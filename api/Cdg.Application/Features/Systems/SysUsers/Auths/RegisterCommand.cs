using AutoMapper;
using Cdg.Application.Services.Interfaces;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;
using Microsoft.Extensions.Configuration;
using System.Text.RegularExpressions;

namespace Cdg.Application.Features.Systems.SysUsers.Auths
{
    public class RegisterCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? UserName { get; set; }
        public string? HashPassword { get; set; }
        public string? ConfirmHashPassword { get; set; }
        public string? Email { get; set; }
    }

    public class RegisterValidator : AbstractValidator<RegisterCommand>
    {
        private readonly ISysUserRepository _repository;
        private readonly IConfiguration _config;

        public RegisterValidator(ISysUserRepository repository, IConfiguration config)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _config = config ?? throw new ArgumentNullException(nameof(config));
            RuleFor(p => p).CustomAsync(async (p, context, cancellation) =>
            {
                if (await _repository.ExistsAsync(x => x.UserName == p.UserName))
                    context.AddFailure(new ValidationFailure("UserName", "Tài khoản đã tồn tại."));

                if (await _repository.ExistsAsync(x => x.Email == p.Email))
                    context.AddFailure(new ValidationFailure("Email", "Email đã tồn tại."));

                if (string.IsNullOrEmpty(p.UserName))
                    context.AddFailure(new ValidationFailure("UserName", "Bạn chưa nhập liệu."));

                if (string.IsNullOrEmpty(p.HashPassword))
                {
                    context.AddFailure(new ValidationFailure("HashPassword", "Bạn chưa nhập liệu."));
                }
                else
                {
                    var password = GenerationJwtToken.DecryptAES(p.HashPassword, _config);
                    var confirmPassword = string.IsNullOrEmpty(p.ConfirmHashPassword)
                        ? string.Empty
                        : GenerationJwtToken.DecryptAES(p.ConfirmHashPassword, _config);

                    if (!Regex.IsMatch(password, @"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])[^\s]{8,}$"))
                        context.AddFailure(new ValidationFailure("HashPassword", "Mật khẩu phải tối thiểu 8 ký tự, không chứa khoảng trắng, gồm chữ hoa, chữ thường, số và ký tự đặc biệt."));
                    else if (string.IsNullOrEmpty(p.ConfirmHashPassword))
                        context.AddFailure(new ValidationFailure("ConfirmHashPassword", "Bạn chưa nhập liệu."));
                    else if (password != confirmPassword)
                        context.AddFailure(new ValidationFailure("ConfirmHashPassword", "Mật khẩu xác nhận khác mật khẩu."));
                }
            });
        }
    }

    public class RegisterHandler : IRequestHandler<RegisterCommand, ApiResponse>
    {
        private readonly ISysUserRepository _repository;
        private readonly INotificationCreator _notifier;
        private readonly IConfiguration _config;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public RegisterHandler(
            ISysUserRepository repository,
            INotificationCreator notifier,
            IConfiguration config,
            IMapper mapper,
            IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _notifier   = notifier   ?? throw new ArgumentNullException(nameof(notifier));
            _config     = config     ?? throw new ArgumentNullException(nameof(config));
            _mapper     = mapper     ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(RegisterCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var exitUser = await _repository.ExistsAsync(x => x.UserName == request.UserName || x.Email == request.Email);
                if (exitUser)
                    return new ApiResponse(true, 101, "Username hoặc Email đã tồn tại.", new Dictionary<string, string[]>
                    {
                        ["UserName"] = ["Username hoặc Email đã tồn tại."],
                        ["Email"] = ["Username hoặc Email đã tồn tại."]
                    });

                string pass = GenerationJwtToken.DecryptAES(request.HashPassword!, _config);
                request.HashPassword = GenerationJwtToken.CalculateMD5Hash(pass);

                SysUser entity = new()
                {
                    Id = Guid.NewGuid(),
                    UserName     = request.UserName,
                    HashPassword = request.HashPassword,
                    Email        = request.Email,
                    IsLock       = false,
                    IsActive     = true,
                    IsAdmin      = false,
                    CreatedAt    = DateTime.UtcNow,
                    CreatedBy = Guid.NewGuid()
                };

                _repository.Add(entity);
                await _unitOfWork.SaveChangesAsync();

                // Thông báo tất cả admin có user mới đăng ký
                var admins = await _repository.GetListByQuery(x => x.IsAdmin == true && x.IsLock == false, null, null);

                if (admins.Any())
                {
                    await _notifier.CreateForManyAsync(
                        userIds  : admins.Select(a => a.Id),
                        title    : "Người dùng mới đăng ký",
                        content  : $"Tài khoản \"{request.UserName}\" ({request.Email}) vừa đăng ký hệ thống.",
                        path     : "/manage/system/user",
                        module   : "System"
                    );
                }

                return new ApiResponse(false, 200, "Đăng ký tài khoản thành công.");
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex.ToString());
                await _unitOfWork.LogErrorAsync("RegisterHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
