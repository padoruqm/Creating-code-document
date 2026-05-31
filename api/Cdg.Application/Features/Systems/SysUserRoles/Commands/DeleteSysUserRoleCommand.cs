using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUserRoles.Commands
{
    public class DeleteSysUserRoleCommand : BaseCommand, IRequest<ApiResponse>
    { }

    public class DeleteUserRoleValidator : AbstractValidator<DeleteSysUserRoleCommand>
    {
        public DeleteUserRoleValidator()
        {
            _ = RuleFor(p => p).Custom((p, context) =>
            {

            });
        }
    }
    public class DeleteUserRoleHandler : IRequestHandler<DeleteSysUserRoleCommand, ApiResponse>
    {
        private readonly ISysUserRoleRepository _repository;
        private readonly IUnitOfWork _unitOfWork;
        public DeleteUserRoleHandler(ISysUserRoleRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteSysUserRoleCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysUserRole entity = await _repository.GetByIdAsync(request.Id);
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
                await _unitOfWork.LogErrorAsync("DeleteUserRoleHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }

}
