using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysRoleMenus.Commands
{
    public class DeleteSysRoleMenuCommand : BaseCommand, IRequest<ApiResponse>
    { }

    public class DeleteSysRoleMenuValidator : AbstractValidator<DeleteSysRoleMenuCommand>
    {
        public DeleteSysRoleMenuValidator()
        {
            _ = RuleFor(p => p).Custom((p, context) =>
            {
            });
        }
    }
    public class DeleteSysRoleMenuHandler : IRequestHandler<DeleteSysRoleMenuCommand, ApiResponse>
    {
        private readonly ISysRoleMenuRepository _repository;
        private readonly IUnitOfWork _unitOfWork;
        public DeleteSysRoleMenuHandler(ISysRoleMenuRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteSysRoleMenuCommand request, CancellationToken cancellationToken)
        {
            try
            {

                SysRoleMenu entity = await _repository.GetByIdAsync(request.Id);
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
                await _unitOfWork.LogErrorAsync("DeleteSysRoleMenuHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }

}
