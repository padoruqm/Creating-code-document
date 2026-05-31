using Cdg.Application.Services.Interfaces;
using Cdg.Core;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUsers.Commands
{
    public class ResetPasswordSysUserCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid TargetUserId { get; set; }
    }

    public class ResetPasswordSysUserHandler : IRequestHandler<ResetPasswordSysUserCommand, ApiResponse>
    {
        private readonly ISysUserRepository _repository;
        private readonly INotificationCreator _notifier;
        private readonly IUnitOfWork _unitOfWork;

        public ResetPasswordSysUserHandler(
            ISysUserRepository repository,
            INotificationCreator notifier,
            IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _notifier   = notifier   ?? throw new ArgumentNullException(nameof(notifier));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(ResetPasswordSysUserCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var user = await _repository.GetByIdAsync(request.TargetUserId);
                if (user == null)
                    return new ApiResponse(true, 101, "Không tìm thấy tài khoản.");

                user.HashPassword = GenerationJwtToken.CalculateMD5Hash("Abc@#123");
                user.UpdateBy     = request.CurrentUserId!.Value;
                user.UpdateAt     = DateTime.UtcNow;

                _repository.Update(user);
                await _unitOfWork.SaveChangesAsync();

                // Thông báo cho user bị reset mật khẩu
                await _notifier.CreateAsync(
                    userId    : request.TargetUserId,
                    title     : "Mật khẩu đã được đặt lại",
                    content   : "Mật khẩu tài khoản của bạn đã được quản trị viên đặt lại. Mật khẩu mặc định: Abc@#123. Vui lòng đổi mật khẩu sau khi đăng nhập.",
                    path      : "/settings/profile",
                    module    : "System",
                    createdBy : request.CurrentUserId
                );

                return new ApiResponse(false, 200, "Đặt lại mật khẩu thành công! Mật khẩu mặc định: Abc@#123");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("ResetPasswordSysUserHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
