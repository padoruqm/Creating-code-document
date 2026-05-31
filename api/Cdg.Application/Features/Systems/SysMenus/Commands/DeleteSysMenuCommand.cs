using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysMenus.Commands
{
    public class DeleteSysMenuCommand : BaseCommand, IRequest<ApiResponse>
    { }

    public class DeleteSysMenuValidator : AbstractValidator<DeleteSysMenuCommand>
    {
        public DeleteSysMenuValidator()
        {
            _ = RuleFor(p => p).Custom((p, context) =>
            {
            });
        }
    }
    public class DeleteSysMenuHandler : IRequestHandler<DeleteSysMenuCommand, ApiResponse>
    {
        private readonly ISysMenuRepository _repository;
        private readonly IUnitOfWork _unitOfWork;
        public DeleteSysMenuHandler(ISysMenuRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteSysMenuCommand request, CancellationToken cancellationToken)
        {
            try
            {

                SysMenu entity = await _repository.GetByIdAsync(request.Id);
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
                await _unitOfWork.LogErrorAsync("DeleteSysMenuHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }

}
