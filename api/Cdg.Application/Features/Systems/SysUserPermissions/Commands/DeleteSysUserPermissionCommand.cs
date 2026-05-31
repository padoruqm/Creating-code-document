using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUserPermissions.Commands
{
    public class DeleteSysUserPermissionCommand : BaseCommand, IRequest<ApiResponse>
    { }

    public class DeleteSysUserPermissionValidator : AbstractValidator<DeleteSysUserPermissionCommand>
    {
        public DeleteSysUserPermissionValidator()
        {
            _ = RuleFor(p => p).Custom((p, context) =>
            {

            });
        }
    }
    public class DeleteSysUserPermissionHandler : IRequestHandler<DeleteSysUserPermissionCommand, ApiResponse>
    {
        private readonly ISysUserPermissionRepository _repository;
        private readonly IUnitOfWork _unitOfWork;
        public DeleteSysUserPermissionHandler(ISysUserPermissionRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteSysUserPermissionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysUserPermission entity = await _repository.GetByIdAsync(request.Id);
                if (entity == null)
                {
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                }

                _repository.Delete(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("DeleteSysUserPermissionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }

}
