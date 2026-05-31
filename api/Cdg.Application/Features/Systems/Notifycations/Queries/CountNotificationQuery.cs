using AutoMapper;
using Cdg.Core;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.Notifycations.Queries
{
    public class CountNotificationQuery : BaseQuery, IRequest<ApiResponse>
    {
    }
    public class CountNotificationHandler : IRequestHandler<CountNotificationQuery, ApiResponse>
    {
        private readonly INotifycationRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public CountNotificationHandler(INotifycationRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(CountNotificationQuery request, CancellationToken cancellationToken)
        {
            try
            {
                int count = await _repository.GetCountAsync(x => x.UserId == request.CurrentUserId && x.IsRead != true, null);
                return new ApiResponse(false, 200, "", count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("CountSysNotificationHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
