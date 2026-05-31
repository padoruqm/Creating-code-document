using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysPermissionFunctions.Commands
{
    public class DeleteSysPermissionFunctionCommand : BaseCommand, IRequest<ApiResponse>
    { }

    public class DeleteSysPermissionFunctionValidator : AbstractValidator<DeleteSysPermissionFunctionCommand>
    {
        public DeleteSysPermissionFunctionValidator()
        {
            _ = RuleFor(p => p).Custom((p, context) =>
            {

            });
        }
    }
    public class DeleteSysPermissionFunctionHandler : IRequestHandler<DeleteSysPermissionFunctionCommand, ApiResponse>
    {
        private readonly ISysPermissionFunctionRepository _repository;
        private readonly IUnitOfWork _unitOfWork;
        public DeleteSysPermissionFunctionHandler(ISysPermissionFunctionRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteSysPermissionFunctionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysPermissionFunction entity = await _repository.GetByIdAsync(request.Id);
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
                await _unitOfWork.LogErrorAsync("DeleteSysPermissionFunctionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }

}
