using System.Text.RegularExpressions;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace Cdg.Application.Features.Systems.SysUsers.Auths
{
    public class ResetPasswordByOtpCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? Email { get; set; }
        public string? ResetToken { get; set; }
        public string? NewHashPassword { get; set; }
        public string? ConfirmHashPassword { get; set; }
    }

    public class ResetPasswordByOtpValidator : AbstractValidator<ResetPasswordByOtpCommand>
    {
        public ResetPasswordByOtpValidator()
        {
            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Bạn chưa nhập email.")
                .EmailAddress().WithMessage("Email không đúng định dạng.")
                .MaximumLength(250).WithMessage("Email không được vượt quá 250 ký tự.");

            RuleFor(x => x.ResetToken)
                .NotEmpty().WithMessage("Phiên đặt lại mật khẩu không hợp lệ.");

            RuleFor(x => x.NewHashPassword)
                .NotEmpty().WithMessage("Bạn chưa nhập mật khẩu mới.");

            RuleFor(x => x.ConfirmHashPassword)
                .NotEmpty().WithMessage("Bạn chưa nhập xác nhận mật khẩu.");
        }
    }

    public class ResetPasswordByOtpHandler : IRequestHandler<ResetPasswordByOtpCommand, ApiResponse>
    {
        private readonly ISysUserRepository _userRepository;
        private readonly ISysOtpCodeRepository _otpRepository;
        private readonly IConfiguration _config;
        private readonly IUnitOfWork _unitOfWork;

        public ResetPasswordByOtpHandler(
            ISysUserRepository userRepository,
            ISysOtpCodeRepository otpRepository,
            IConfiguration config,
            IUnitOfWork unitOfWork)
        {
            _userRepository = userRepository ?? throw new ArgumentNullException(nameof(userRepository));
            _otpRepository = otpRepository ?? throw new ArgumentNullException(nameof(otpRepository));
            _config = config ?? throw new ArgumentNullException(nameof(config));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(ResetPasswordByOtpCommand request, CancellationToken cancellationToken)
        {
            try
            {
                string normalizedEmail = OtpSecurityHelper.NormalizeEmail(request.Email);
                DateTime utcNow = DateTime.UtcNow;

                if (!OtpSecurityHelper.TryValidateForgotPasswordResetToken(request.ResetToken, normalizedEmail,
                    _config, out Guid userId, out Guid otpId))
                {
                    return new ApiResponse(true, 101, "Phiên đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.");
                }

                SysUser? user = await _userRepository.GetByIdAsync(userId);
                if (user == null || OtpSecurityHelper.NormalizeEmail(user.Email) != normalizedEmail)
                {
                    return new ApiResponse(true, 101, "Người dùng không tồn tại.");
                }

                SysOtpCode? otpCode = await _otpRepository.Queryable(x =>
                        x.Id == otpId &&
                        x.UserId == userId &&
                        x.Email == normalizedEmail &&
                        x.Purpose == OtpSecurityHelper.ForgotPasswordPurpose)
                    .FirstOrDefaultAsync(cancellationToken);

                if (otpCode == null || otpCode.UsedAt == null || otpCode.InvalidatedAt != null || otpCode.ExpiredAt <= utcNow)
                {
                    return new ApiResponse(true, 101, "Phiên đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.");
                }

                string newPassword = GenerationJwtToken.DecryptAES(request.NewHashPassword!, _config);
                string confirmPassword = GenerationJwtToken.DecryptAES(request.ConfirmHashPassword!, _config);

                if (newPassword != confirmPassword)
                {
                    return new ApiResponse(true, 101, "Mật khẩu xác nhận không khớp.");
                }

                if (!Regex.IsMatch(newPassword, @"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])[^\s]{8,}$"))
                {
                    return new ApiResponse(true, 101, "Mật khẩu phải tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.");
                }

                user.HashPassword = GenerationJwtToken.CalculateMD5Hash(newPassword);
                otpCode.InvalidatedAt = utcNow;

                _userRepository.Update(user);
                _otpRepository.Update(otpCode);
                await _unitOfWork.SaveChangesAsync(cancellationToken);

                return new ApiResponse(false, 200, "Đặt lại mật khẩu thành công.");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("ResetPasswordByOtpHandler", ex, cancellationToken);
                return new ApiResponse(true, 101, "Lỗi đặt lại mật khẩu.");
            }
        }
    }
}
