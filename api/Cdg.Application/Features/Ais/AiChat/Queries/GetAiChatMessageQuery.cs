using AutoMapper;
using Cdg.Application.Services.Interfaces;
using Cdg.Core;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Ais.AiChat.Queries
{
    public class GetAiChatMessageQuery : BaseQuery, IRequest<ApiResponse>
    {
        public Guid? SessionId { get; set; }
        public Guid? GuestKey { get; set; }
    }

    public class GetAiChatMessageHandler : IRequestHandler<GetAiChatMessageQuery, ApiResponse>
    {
        private readonly IAiChatMessageRepository _repository;
        private readonly IAiChatSessionRepository _sessionRepository;
        private readonly IAiChatLimitService _aiChatLimitService;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetAiChatMessageHandler(
            IAiChatMessageRepository repository,
            IAiChatSessionRepository sessionRepository,
            IAiChatLimitService aiChatLimitService,
            IMapper mapper,
            IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _sessionRepository = sessionRepository ?? throw new ArgumentNullException(nameof(sessionRepository));
            _aiChatLimitService = aiChatLimitService ?? throw new ArgumentNullException(nameof(aiChatLimitService));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetAiChatMessageQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var actorValidation = _aiChatLimitService.ValidateActor(request.CurrentUserId, request.GuestKey);
                if (actorValidation != null)
                    return actorValidation;

                if (!request.SessionId.HasValue)
                    return new ApiResponse(true, 400, "Thiếu SessionId.");

                var session = await _sessionRepository.GetByIdAsync(request.SessionId.Value);
                if (session == null)
                    return new ApiResponse(true, 404, "Không tìm thấy dữ liệu.");

                if (!_aiChatLimitService.HasSessionAccess(session, request.CurrentUserId, request.GuestKey))
                    return _aiChatLimitService.CreateSessionAccessDeniedResponse();

                if (request.Take == 0)
                    request.Take = int.MaxValue;

                var list = await _repository.GetAsync(
                    MessageSpecification.Predicate(request),
                    MessageSpecification.Order(),
                    MessageSpecification.Include(),
                    request.Skip,
                    request.Take);

                var count = await _repository.GetCountAsync(MessageSpecification.Predicate(request), null);
                var result = list?.Any() == true
                    ? _mapper.Map<List<AiChatMessageDto>>(list)
                    : new List<AiChatMessageDto>();

                return new ApiResponse(false, 200, "Thao tác thành công!", result, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetAiChatMessageHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }
}
