using AutoMapper;
using Cdg.Core;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Ais.AiChat.Queries
{
    public class GetAiChatSessionQuery : BaseQuery, IRequest<ApiResponse>
    {
        public Guid? UserId { get; set; }
        public Guid? GuestKey { get; set; }
    }

    public class GetAiChatSessionHandler : IRequestHandler<GetAiChatSessionQuery, ApiResponse>
    {
        private readonly IAiChatSessionRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetAiChatSessionHandler(IAiChatSessionRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetAiChatSessionQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.CurrentUserId.HasValue)
                {
                    request.UserId = request.CurrentUserId;
                    request.GuestKey = null;
                }
                else if (!request.GuestKey.HasValue || request.GuestKey == Guid.Empty)
                {
                    return new ApiResponse(true, 400, "Thiếu GuestKey cho người dùng chưa đăng nhập.");
                }

                if (request.Take == 0)
                    request.Take = 20;

                var list = await _repository.GetAsync(
                    SessionSpecification.Predicate(request),
                    SessionSpecification.Order(),
                    SessionSpecification.Include(),
                    request.Skip,
                    request.Take);

                var count = await _repository.GetCountAsync(SessionSpecification.Predicate(request), null);
                var result = list?.Any() == true
                    ? _mapper.Map<List<AiChatSessionDto>>(list)
                    : new List<AiChatSessionDto>();

                return new ApiResponse(false, 200, "Thao tác thành công!", result, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetAiChatSessionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }
}
