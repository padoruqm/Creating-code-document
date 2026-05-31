using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFunctionOperations.Commands
{
    public class DeleteSysFunctionOperationCommand : BaseCommand, IRequest<ApiResponse>
    { }

    public class DeleteSysFunctionOperationValidator : AbstractValidator<DeleteSysFunctionOperationCommand>
    {
        public DeleteSysFunctionOperationValidator()
        {
            _ = RuleFor(p => p).Custom((p, context) =>
            {

            });
        }
    }
    public class DeleteSysFunctionOperationHandler : IRequestHandler<DeleteSysFunctionOperationCommand, ApiResponse>
    {
        private readonly ISysFunctionOperationRepository _repository;
        private readonly IUnitOfWork _unitOfWork;
        public DeleteSysFunctionOperationHandler(ISysFunctionOperationRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteSysFunctionOperationCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysFunctionOperation entity = await _repository.GetByIdAsync(request.Id);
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
                await _unitOfWork.LogErrorAsync("DeleteSysFunctionOperationHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }

}
