using Cdg.Core;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFeedbacks.Commands
{
    public class DeleteMultipleSysFeedbackCommand : BaseCommand, IRequest<ApiResponse>
    {
        public List<Guid> Ids { get; set; } = new();
    }

    public class DeleteMultipleSysFeedbackHandler : IRequestHandler<DeleteMultipleSysFeedbackCommand, ApiResponse>
    {
        private readonly ISysFeedbackRepository _repository;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteMultipleSysFeedbackHandler(ISysFeedbackRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(DeleteMultipleSysFeedbackCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Ids == null || !request.Ids.Any())
                    return new ApiResponse(true, 400, "Chưa chọn bản ghi.");

                var entities = await _repository.GetListByQuery(x => request.Ids.Contains(x.Id));
                _repository.DeleteMany(entities);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", null, request.Ids.Count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("DeleteMultipleSysFeedbackHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }
}
