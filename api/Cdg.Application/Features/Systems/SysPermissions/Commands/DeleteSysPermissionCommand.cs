using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysPermissions.Commands
{
    public class DeleteSysPermissionCommand : BaseCommand, IRequest<ApiResponse>
    { }
    public class DeleteSysPermissionValidator : AbstractValidator<DeleteSysPermissionCommand>
    {
        public DeleteSysPermissionValidator()
        {
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                //if (string.IsNullOrEmpty(p.Code))
                //    context.AddFailure(new ValidationFailure("Code", "Bạn chưa nhập liệu."));
                //if (string.IsNullOrEmpty(p.Name))
                //    context.AddFailure(new ValidationFailure("Name", "Bạn chưa nhập liệu."));
            });
        }
    }
    public class DeleteSysPermissionHandler : IRequestHandler<DeleteSysPermissionCommand, ApiResponse>
    {
        private readonly ISysPermissionRepository _repository;
        private readonly ISysPermissionFunctionRepository _permissionFunctionRepository;
        private readonly ISysUserPermissionRepository _userPermissionRepository;
        private readonly IUnitOfWork _unitOfWork;
        public DeleteSysPermissionHandler(ISysPermissionRepository repository, ISysPermissionFunctionRepository permissionFunctionRepository, ISysUserPermissionRepository userPermissionRepository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _permissionFunctionRepository = permissionFunctionRepository ?? throw new ArgumentNullException(nameof(permissionFunctionRepository));
            _userPermissionRepository = userPermissionRepository ?? throw new ArgumentNullException(nameof(userPermissionRepository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteSysPermissionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysPermission entity = await _repository.GetByIdAsync(request.Id);
                if (entity == null)
                {
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                }

                _permissionFunctionRepository.DeleteByQuery(x => x.PermissionId == entity.Id);
                _userPermissionRepository.DeleteByQuery(x => x.PermissionId == entity.Id);
                _repository.Delete(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("DeleteSysPermissionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }

}
