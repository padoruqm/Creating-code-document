using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;
using Microsoft.Extensions.Configuration;

namespace Cdg.Application.Features.Systems.SysUsers.Auths
{
    public class GetTokenCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? UserName { get; set; }
        public string? Password { get; set; }
    }
    public class GetTokenValidator : AbstractValidator<GetTokenCommand>
    {
        public GetTokenValidator()
        {
        }
    }
    public class GetTokenHandler : IRequestHandler<GetTokenCommand, ApiResponse>
    {
        private readonly ISysUserRepository _repository;
        private readonly IConfiguration _config;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public GetTokenHandler(ISysUserRepository repository, IConfiguration config, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));

            _config = config ?? throw new ArgumentNullException(nameof(config));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(GetTokenCommand request, CancellationToken cancellationToken)
        {
            try
            {
                string pass = GenerationJwtToken.DecryptAES(request.Password!, _config);
                request.Password = GenerationJwtToken.CalculateMD5Hash(pass);
                SysUser entity = _repository.Login(request.UserName!, request.Password);
                if (entity != null)
                {
                    return new ApiResponse(false, 200, "", new
                    {
                        UserName = request.UserName!,
                        IdToken = GenerationJwtToken.GenerateJwtTokenUser(entity, _config)
                    });
                }
                else return new ApiResponse(true, 100, "Không tìm thấy Người dùng.");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("LoginHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu." + ex);
            }
        }
    }

}
