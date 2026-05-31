using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace Cdg.Application.Features.Systems.SysUsers.Auths
{
    public class VerifyForgotPasswordOtpCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? Email { get; set; }
        public string? OtpCode { get; set; }
    }

    public class VerifyForgotPasswordOtpValidator : AbstractValidator<VerifyForgotPasswordOtpCommand>
    {
        public VerifyForgotPasswordOtpValidator()
        {
            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Bạn chưa nhập email.")
                .EmailAddress().WithMessage("Email không đúng định dạng.")
                .MaximumLength(250).WithMessage("Email không được vượt quá 250 ký tự.");

            RuleFor(x => x.OtpCode)
                .NotEmpty().WithMessage("Bạn chưa nhập mã OTP.")
                .Matches(@"^\d{6}$").WithMessage("Mã OTP phải gồm 6 chữ số.");
        }
    }

    public class VerifyForgotPasswordOtpHandler : IRequestHandler<VerifyForgotPasswordOtpCommand, ApiResponse>
    {
        private readonly ISysUserRepository _userRepository;
        private readonly ISysOtpCodeRepository _otpRepository;
        private readonly IConfiguration _config;
        private readonly IUnitOfWork _unitOfWork;

        public VerifyForgotPasswordOtpHandler(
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

        public async Task<ApiResponse> Handle(VerifyForgotPasswordOtpCommand request, CancellationToken cancellationToken)
        {
            try
            {
                string normalizedEmail = OtpSecurityHelper.NormalizeEmail(request.Email);
                DateTime utcNow = DateTime.UtcNow;

                SysUser? user = await _userRepository.Queryable(x => x.Email != null && x.Email.ToLower() == normalizedEmail)
                    .FirstOrDefaultAsync(cancellationToken);

                if (user == null)
                {
                    return new ApiResponse(true, 101, "Mã OTP không hợp lệ hoặc đã hết hạn.");
                }

                SysOtpCode? otpCode = await _otpRepository.Queryable(x =>
                        x.UserId == user.Id &&
                        x.Email == normalizedEmail &&
                        x.Purpose == OtpSecurityHelper.ForgotPasswordPurpose &&
                        x.UsedAt == null &&
                        x.InvalidatedAt == null)
                    .OrderByDescending(x => x.CreatedAt)
                    .FirstOrDefaultAsync(cancellationToken);

                if (otpCode == null)
                {
                    return new ApiResponse(true, 101, "Mã OTP không hợp lệ hoặc đã hết hạn.");
                }

                if (otpCode.ExpiredAt <= utcNow)
                {
                    otpCode.InvalidatedAt = utcNow;
                    _otpRepository.Update(otpCode);
                    await _unitOfWork.SaveChangesAsync(cancellationToken);
                    return new ApiResponse(true, 101, "Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.");
                }

                if (otpCode.AttemptCount >= OtpSecurityHelper.ForgotPasswordMaxAttempts)
                {
                    otpCode.InvalidatedAt ??= utcNow;
                    _otpRepository.Update(otpCode);
                    await _unitOfWork.SaveChangesAsync(cancellationToken);
                    return new ApiResponse(true, 101, "Mã OTP đã bị khóa. Vui lòng yêu cầu mã mới.");
                }

                bool isValidOtp = OtpSecurityHelper.VerifyOtp(normalizedEmail, OtpSecurityHelper.ForgotPasswordPurpose,
                    request.OtpCode!, otpCode.OtpHash, _config);

                if (!isValidOtp)
                {
                    otpCode.AttemptCount += 1;
                    if (otpCode.AttemptCount >= OtpSecurityHelper.ForgotPasswordMaxAttempts)
                    {
                        otpCode.InvalidatedAt = utcNow;
                    }

                    _otpRepository.Update(otpCode);
                    await _unitOfWork.SaveChangesAsync(cancellationToken);

                    if (otpCode.InvalidatedAt != null)
                    {
                        return new ApiResponse(true, 101, "Mã OTP đã bị khóa. Vui lòng yêu cầu mã mới.");
                    }

                    int remainAttempts = OtpSecurityHelper.ForgotPasswordMaxAttempts - otpCode.AttemptCount;
                    return new ApiResponse(true, 101, $"Mã OTP không đúng. Bạn còn {remainAttempts} lần thử.");
                }

                otpCode.UsedAt = utcNow;
                _otpRepository.Update(otpCode);
                await _unitOfWork.SaveChangesAsync(cancellationToken);

                DateTime resetTokenExpiredAt = utcNow.AddMinutes(OtpSecurityHelper.ForgotPasswordResetTokenExpiresInMinutes);
                string resetToken = OtpSecurityHelper.GenerateForgotPasswordResetToken(user.Id, otpCode.Id,
                    normalizedEmail, _config, resetTokenExpiredAt);

                return new ApiResponse(false, 200, "Xác thực OTP thành công.", new
                {
                    ResetToken = resetToken,
                    ExpiredAt = resetTokenExpiredAt
                });
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("VerifyForgotPasswordOtpHandler", ex, cancellationToken);
                return new ApiResponse(true, 101, "Lỗi xác thực mã OTP.");
            }
        }
    }
}
