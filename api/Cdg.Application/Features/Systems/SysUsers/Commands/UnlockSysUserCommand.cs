using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUsers.Commands
{
    public class UnlockSysUserCommand : BaseCommand, IRequest<ApiResponse>
    {
        public List<Guid>? ListIds { get; set; }
    }

    public class UnlockSysUserValidator : AbstractValidator<UnlockSysUserCommand>
    {
        public UnlockSysUserValidator()
        {
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (p.ListIds == null || p.ListIds.Count == 0)
                {
                    context.AddFailure(new ValidationFailure("ListIds", "Bạn chưa chọn tài khoản nào."));
                }
            });
        }
    }

    public class UnlockSysUserHandler : IRequestHandler<UnlockSysUserCommand, ApiResponse>
    {
        private readonly ISysUserRepository _repository;
        private readonly IUnitOfWork _unitOfWork;

        public UnlockSysUserHandler(ISysUserRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(UnlockSysUserCommand request, CancellationToken cancellationToken)
        {
            try
            {
                List<SysUser> users = await _repository.GetListByQuery(x => request.ListIds!.Contains(x.Id) && x.IsLock == true);
                if (users == null || users.Count == 0)
                {
                    return new ApiResponse(true, 101, "Không tìm thấy tài khoản cần mở khóa.");
                }

                foreach (var user in users)
                {
                    user.IsLock = false;
                    user.UpdateBy = request.CurrentUserId;
                    user.UpdateAt = DateTime.UtcNow;
                }

                _repository.UpdateRange(users);
                await _unitOfWork.SaveChangesAsync();

                return new ApiResponse(false, 200, "Mở khóa tài khoản thành công.");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UnlockSysUserHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
