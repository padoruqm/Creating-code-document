using Cdg.Core;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysNews.Commands
{
    public class DeleteSysNewCommand : BaseCommand, IRequest<ApiResponse> { }

    public class DeleteSysNewHandler : IRequestHandler<DeleteSysNewCommand, ApiResponse>
    {
        private readonly ISysNewRepository _repository;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteSysNewHandler(ISysNewRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(DeleteSysNewCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if (!await _repository.ExistsAsync(x => x.Id == request.Id))
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");

                _repository.Delete(request.Id!.Value);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", null, 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("DeleteSysNewHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }
}
