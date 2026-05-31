using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Reports.Commands
{
    public class DeleteReportCommand : BaseCommand, IRequest<ApiResponse> { }

    public class DeleteReportValidator : AbstractValidator<DeleteReportCommand> { }

    public class DeleteReportHandler : IRequestHandler<DeleteReportCommand, ApiResponse>
    {
        private readonly IReportRepository _repository;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteReportHandler(IReportRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(DeleteReportCommand request, CancellationToken cancellationToken)
        {
            try
            {
                Report entity = await _repository.GetByIdAsync(request.Id);
                if (entity == null)
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                if (entity.Status == 1)
                    return new ApiResponse(true, 101, "Báo cáo đã nộp, không thể xóa.");

                _repository.Delete(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Xóa thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("DeleteReportHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }
}
