using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFeedbacks.Commands
{
    public class DeleteSysFeedbackCommand : BaseCommand, IRequest<ApiResponse> { }

    public class DeleteSysFeedbackValidator : AbstractValidator<DeleteSysFeedbackCommand>
    {
        public DeleteSysFeedbackValidator() { }
    }

    public class DeleteSysFeedbackHandler : IRequestHandler<DeleteSysFeedbackCommand, ApiResponse>
    {
        private readonly ISysFeedbackRepository _repository;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteSysFeedbackHandler(ISysFeedbackRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(DeleteSysFeedbackCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysFeedback entity = await _repository.GetByIdAsync(request.Id);
                if (entity == null)
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");

                _repository.Delete(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("DeleteSysFeedbackHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }
}
