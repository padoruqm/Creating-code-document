using Cdg.Application.Services.Implementations;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace Cdg.Application.Features.Systems.SysUsers.Auths
{
    public class ForgotPasswordCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? Email { get; set; }
    }

    public class ForgotPasswordValidator : AbstractValidator<ForgotPasswordCommand>
    {
        public ForgotPasswordValidator()
        {
            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Bạn chưa nhập email.")
                .EmailAddress().WithMessage("Email không đúng định dạng.")
                .MaximumLength(250).WithMessage("Email không được vượt quá 250 ký tự.");
        }
    }

    public class ForgotPasswordHandler : IRequestHandler<ForgotPasswordCommand, ApiResponse>
    {
        private readonly ISysUserRepository _userRepository;
        private readonly ISysOtpCodeRepository _otpRepository;
        private readonly IConfiguration _config;
        private readonly IUnitOfWork _unitOfWork;

        public ForgotPasswordHandler(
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

        public async Task<ApiResponse> Handle(ForgotPasswordCommand request, CancellationToken cancellationToken)
        {
            try
            {
                string normalizedEmail = OtpSecurityHelper.NormalizeEmail(request.Email);
                SysUser? user = await _userRepository.Queryable(x => x.Email != null && x.Email.ToLower() == normalizedEmail)
                    .FirstOrDefaultAsync(cancellationToken);

                if (user == null)
                {
                    return new ApiResponse(true, 101, "Email không hợp lệ.");
                }

                DateTime utcNow = DateTime.UtcNow;
                List<SysOtpCode> recentOtpRequests = await _otpRepository.Queryable(x =>
                        x.UserId == user.Id &&
                        x.Purpose == OtpSecurityHelper.ForgotPasswordPurpose &&
                        x.CreatedAt >= utcNow.AddHours(-1))
                    .OrderByDescending(x => x.CreatedAt)
                    .ToListAsync(cancellationToken);

                SysOtpCode? latestOtpRequest = recentOtpRequests.FirstOrDefault();
                if (latestOtpRequest != null)
                {
                    DateTime nextAllowedRequestAt = latestOtpRequest.CreatedAt
                        .AddSeconds(OtpSecurityHelper.ForgotPasswordRequestCooldownSeconds);

                    if (nextAllowedRequestAt > utcNow)
                    {
                        int retryAfterSeconds = Math.Max(1,
                            (int)Math.Ceiling((nextAllowedRequestAt - utcNow).TotalSeconds));

                        return new ApiResponse(true, 429,
                            $"Bạn thao tác quá nhanh. Vui lòng thử lại sau {retryAfterSeconds} giây.");
                    }
                }

                if (recentOtpRequests.Count >= OtpSecurityHelper.ForgotPasswordMaxRequestsPerHour)
                {
                    DateTime oldestRequestInWindow = recentOtpRequests.Min(x => x.CreatedAt);
                    int retryAfterMinutes = Math.Max(1,
                        (int)Math.Ceiling(oldestRequestInWindow.AddHours(1).Subtract(utcNow).TotalMinutes));

                    return new ApiResponse(true, 429,
                        $"Bạn đã yêu cầu OTP quá nhiều lần. Vui lòng thử lại sau khoảng {retryAfterMinutes} phút.");
                }

                List<SysOtpCode> currentOtpCodes = await _otpRepository.Queryable(x =>
                        x.UserId == user.Id &&
                        x.Purpose == OtpSecurityHelper.ForgotPasswordPurpose &&
                        x.InvalidatedAt == null)
                    .ToListAsync(cancellationToken);

                foreach (SysOtpCode otpCode in currentOtpCodes)
                {
                    otpCode.InvalidatedAt = utcNow;
                }

                if (currentOtpCodes.Count > 0)
                {
                    _otpRepository.UpdateRange(currentOtpCodes);
                }

                string otp = OtpSecurityHelper.GenerateNumericOtp();
                var newOtpCode = new SysOtpCode
                {
                    Id = Guid.NewGuid(),
                    UserId = user.Id,
                    Email = normalizedEmail,
                    Purpose = OtpSecurityHelper.ForgotPasswordPurpose,
                    OtpHash = OtpSecurityHelper.HashOtp(normalizedEmail, OtpSecurityHelper.ForgotPasswordPurpose, otp, _config),
                    ExpiredAt = utcNow.AddMinutes(OtpSecurityHelper.ForgotPasswordOtpExpiresInMinutes),
                    AttemptCount = 0,
                    CreatedAt = utcNow
                };

                _otpRepository.Add(newOtpCode);
                await _unitOfWork.SaveChangesWithTransactionAsync(cancellationToken);

                bool isSent = await MailService.SendMail(_config, normalizedEmail,
                    "Mã OTP đặt lại mật khẩu", BuildForgotPasswordOtpMail(user, otp, newOtpCode.ExpiredAt));

                if (!isSent)
                {
                    _otpRepository.Delete(newOtpCode);
                    await _unitOfWork.SaveChangesAsync(cancellationToken);
                    return new ApiResponse(true, 101, "Không thể gửi mã OTP. Vui lòng thử lại.");
                }

                return new ApiResponse(false, 200, "Mã OTP đã được gửi tới email của bạn.");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("ForgotPasswordHandler", ex, cancellationToken);
                return new ApiResponse(true, 101, "Lỗi xử lý quên mật khẩu.");
            }
        }

        private static string BuildForgotPasswordOtpMail(SysUser user, string otp, DateTime expiredAt)
        {
            string displayName = !string.IsNullOrWhiteSpace(user.FullName) ? user.FullName : user.Email;
            string expiredAtText = expiredAt.ToLocalTime().ToString("HH:mm dd/MM/yyyy");

            return $@"
                <div style='font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;'>
                    <div style='background: linear-gradient(135deg, #0f62fe, #1274ff); padding: 24px; color: #ffffff;'>
                        <h2 style='margin: 0; font-size: 22px;'>Xác thực quên mật khẩu</h2>
                        <p style='margin: 8px 0 0; opacity: 0.9;'>Mã OTP này dùng để xác thực yêu cầu đặt lại mật khẩu.</p>
                    </div>
                    <div style='padding: 28px; color: #1f2937;'>
                        <p>Xin chào <strong>{displayName}</strong>,</p>
                        <p>Hệ thống vừa nhận được yêu cầu đặt lại mật khẩu cho tài khoản của bạn.</p>
                        <p>Vui lòng nhập mã OTP sau để tiếp tục:</p>
                        <div style='margin: 24px 0; padding: 18px; text-align: center; background: #f3f6fb; border-radius: 10px;'>
                            <span style='font-size: 32px; font-weight: 700; letter-spacing: 10px; color: #0f62fe;'>{otp}</span>
                        </div>
                        <p>Mã OTP sẽ hết hạn vào <strong>{expiredAtText}</strong>.</p>
                        <p style='margin-bottom: 0;'>Nếu bạn không thực hiện thao tác này, hãy bỏ qua email để giữ an toàn cho tài khoản.</p>
                    </div>
                </div>";
        }
    }
}
