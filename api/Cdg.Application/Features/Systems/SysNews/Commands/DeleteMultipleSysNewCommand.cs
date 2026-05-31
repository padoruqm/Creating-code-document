using Cdg.Core;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysNews.Commands
{
    public class DeleteMultipleSysNewCommand : BaseCommand, IRequest<ApiResponse>
    {
        public List<Guid> Ids { get; set; } = new();
    }

    public class DeleteMultipleSysNewHandler : IRequestHandler<DeleteMultipleSysNewCommand, ApiResponse>
    {
        private readonly ISysNewRepository _repository;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteMultipleSysNewHandler(ISysNewRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(DeleteMultipleSysNewCommand request, CancellationToken cancellationToken)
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
                await _unitOfWork.LogErrorAsync("DeleteMultipleSysNewHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }
}
