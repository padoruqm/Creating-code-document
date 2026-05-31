using AutoMapper;
using Cdg.Application.Authorization;
using Cdg.Core.Exceptions;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;
using Cdg.Dto;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Newtonsoft.Json;
using System.IdentityModel.Tokens.Jwt;
using System.Text;

namespace Cdg.API.Middleware
{
    public class AuthenticationFilter : IAsyncActionFilter
    {
        private readonly IConfiguration _configuration;
        private CdgContext _dbContext;
        private readonly IMapper _mapper;

        public AuthenticationFilter(IConfiguration configuration, CdgContext dbContext, IMapper mapper)
        {
            _configuration = configuration ?? throw new ArgumentNullException(nameof(configuration));
            _dbContext = dbContext ?? throw new ArgumentNullException(nameof(dbContext));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
        }

        public async Task OnActionExecutionAsync(ActionExecutingContext filterContext, ActionExecutionDelegate next)
        {
            bool isPublicEndpoint = AuthorizationEndpointHelper.IsPublicEndpoint(filterContext);

            if (CheckApikey(filterContext))
            {
                await next();
                return;
            }

            if (!filterContext.HttpContext.Request.Headers.ContainsKey("Authorization"))
            {
                if (isPublicEndpoint) { await next(); return; }
                throw new UnauthorizedException("Not found");
            }

            string idToken = filterContext.HttpContext.Request.Headers["Authorization"]!;
            idToken = idToken.Replace("Bearer ", "").Trim();
            if (string.IsNullOrEmpty(idToken) || idToken.ToLower() == "null")
            {
                if (isPublicEndpoint) { await next(); return; }
                throw new UnauthorizedException("Bearer NotFound");
            }

            SysUser? user;
            try
            {
                user = await CheckAzureAuthenticationAsync(filterContext, idToken);
            }
            catch when (isPublicEndpoint)
            {
                await next();
                return;
            }

            if (user != null && filterContext.HttpContext.Request.Method != "GET")
            {
                string requestData = "";
                if (filterContext.ActionArguments != null && filterContext.ActionArguments.Count > 0)
                {
                    requestData = JsonConvert.SerializeObject(filterContext.ActionArguments);
                }

                ActionLog actionLog = new ActionLog()
                {
                    Id = Guid.NewGuid(),
                    UserId = user.Id,
                    UserName = !string.IsNullOrEmpty(user.UserName) ? user.UserName : "",
                    Action = $"{filterContext.HttpContext.Connection.RemoteIpAddress}||{filterContext.HttpContext.Request.Method}||{filterContext.HttpContext.Request.Path}",
                    CreatedAt = DateTime.UtcNow,
                    CreatedBy = user.Id,
                    Message = requestData
                };
                _dbContext.ActionLogs.Add(actionLog);
                await _dbContext.SaveChangesAsync();
            }

            if (isPublicEndpoint)
            {
                await next();
                return;
            }

            CheckAuthorization(filterContext, user!);
            await next();
        }

        private async Task<SysUser> CheckAzureAuthenticationAsync(ActionExecutingContext context, string idToken)
        {
            try
            {
                if (!string.IsNullOrEmpty(idToken) && idToken.ToLower() != "null")
                {
                    var tokenHandler = new JwtSecurityTokenHandler();
                    var validationParameters = new TokenValidationParameters()
                    {
                        ValidateIssuerSigningKey = true,
                        IssuerSigningKey = new SymmetricSecurityKey(Encoding.ASCII.GetBytes(_configuration["Encryp:TokenKey"]!.ToString())),
                        ValidateIssuer = true,
                        ValidIssuer = _configuration["Encryp:Issuer"]!.ToString(),
                        ValidateAudience = true,
                        ValidAudience = _configuration["Encryp:Audience"]!.ToString(),
                        ValidateLifetime = true,
                        ClockSkew = TimeSpan.Zero
                    };
                    var parsedJwt = tokenHandler.ReadToken(idToken) as JwtSecurityToken;
                    string? username = parsedJwt!.Claims.Where(c => c.Type == "unique_name").Select(c => c.Value).FirstOrDefault();
                    SysUser? user = await _dbContext.SysUsers.Where(u => username == u.UserName).AsNoTracking().FirstOrDefaultAsync();
                    if (user == null)
                        throw new UnauthorizedException("Không tìm thấy thông tin user");
                    try
                    {
                        tokenHandler.ValidateToken(idToken, validationParameters, out _);
                    }
                    catch
                    {
                        throw new UnauthorizedException("Đăng nhập lại!");
                    }
                    SysUserDto userDto = _mapper.Map<SysUserDto>(user);
                    context.HttpContext.User = new MyPrincipal(userDto);
                    return user;
                }
                else
                    throw new UnauthorizedException("Đăng nhập lại!");
            }
            catch (UnauthorizedException)
            {
                throw;
            }
            catch
            {
                throw new UnauthorizedException("Đăng nhập lại!");
            }
        }

        static byte[] FromBase64Url(string base64Url)
        {
            string padded = base64Url.Length % 4 == 0
                ? base64Url : base64Url + "====".Substring(base64Url.Length % 4);
            string base64 = padded.Replace("_", "/")
                                  .Replace("-", "+");
            return Convert.FromBase64String(base64);
        }

        private void CheckAuthorization(ActionExecutingContext context, SysUser User)
        {
            string method = context.HttpContext.Request.Method.Trim().ToUpperInvariant();
            string url = AuthorizationEndpointHelper.NormalizePath(context.HttpContext.Request.Path.Value);

            if (AuthorizationEndpointHelper.IsPermissionBypassEndpoint(method, url))
            {
                return;
            }

            try
            {
                List<Guid> operationIds = _dbContext.SysOperations
                    .AsNoTracking()
                    .Where(o => o.IsActive
                        && o.Type == 1
                        && o.Method != null
                        && o.Api != null
                        && o.Method.ToUpper() == method)
                    .ToList()
                    .Where(o => !PublicOperationCatalog.IsPermissionBypassOperationCode(o.Code)
                        && AuthorizationEndpointHelper.IsApiMatch(o.Api!, url))
                    .Select(o => o.Id)
                    .Distinct()
                    .ToList();

                if (operationIds.Count == 0)
                {
                    throw new UnauthorizedException("Bạn chưa phân quyền thao tác!");
                }

                bool hasPermission =
                    (from up in _dbContext.SysUserPermissions.AsNoTracking()
                     join p in _dbContext.SysPermissions.AsNoTracking() on up.PermissionId equals p.Id
                     join pf in _dbContext.SysPermissionFunctions.AsNoTracking() on p.Id equals pf.PermissionId
                     join f in _dbContext.SysFunctions.AsNoTracking() on pf.FunctionId equals f.Id
                     join fo in _dbContext.SysFunctionOperations.AsNoTracking() on f.Id equals fo.FunctionId
                     where up.UserId == User.Id
                        && p.IsActive
                        && f.IsActive
                        && operationIds.Contains(fo.OperationId)
                     select fo.OperationId)
                    .Any();

                if (!hasPermission)
                {
                    throw new UnauthorizedException("Bạn không có quyền truy cập");
                }
            }
            catch (Exception ex)
            {
                SaveAuthorizationErrorLog(url, method, User, ex);
                throw;
            }
        }

        private void SaveAuthorizationErrorLog(string url, string method, SysUser user, Exception ex)
        {
            try
            {
                _dbContext.ErrorLogs.Add(new ErrorLog
                {
                    Id = Guid.NewGuid(),
                    Action = $"{method} {url}",
                    Message = ex.Message,
                    InnerException = $"CheckAuthorization | UserId: {user.Id} | UserName: {user.UserName}",
                    CreatedAt = DateTime.UtcNow
                });
                _dbContext.SaveChanges();
            }
            catch
            {
                // logging must not break the main flow
            }
        }

        private bool CheckApikey(ActionExecutingContext context)
        {
            if (context.HttpContext.Request.Headers.ContainsKey("apikey")
                && context.HttpContext.Request.Headers.ContainsKey("X-Username"))
            {
                string consumer = context.HttpContext.Request.Headers["X-Username"];
                string apikey = context.HttpContext.Request.Headers["apikey"];
                string url = context.HttpContext.Request.Path.Value;

                string KongApiKey = _configuration["AuthenApi:ApiKey"];

                if (KongApiKey == null) throw new Exception("Xin lỗi, sai thông tin kết nối với hệ thống.");
                List<string> lstApiKey = KongApiKey.Split(';').ToList();
                if (!lstApiKey.Any(x => x == apikey)) throw new Exception("Xin lỗi, sai thông tin kết nối với hệ thống.");
                return true;
            }
            else return false;
        }
    }
}
