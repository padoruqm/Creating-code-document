using Cdg.Application.Services.Interfaces;
using Cdg.Core;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Ais.AiChat.Commands
{
    public class DeleteAiChatSessionCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? GuestKey { get; set; }
    }

    public class DeleteAiChatSessionHandler : IRequestHandler<DeleteAiChatSessionCommand, ApiResponse>
    {
        private readonly IAiChatSessionRepository _repository;
        private readonly IAiChatMessageRepository _messageRepository;
        private readonly IAiChatLimitService _aiChatLimitService;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteAiChatSessionHandler(
            IAiChatSessionRepository repository,
            IAiChatMessageRepository messageRepository,
            IAiChatLimitService aiChatLimitService,
            IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _messageRepository = messageRepository ?? throw new ArgumentNullException(nameof(messageRepository));
            _aiChatLimitService = aiChatLimitService ?? throw new ArgumentNullException(nameof(aiChatLimitService));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(DeleteAiChatSessionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var entity = await _repository.GetByIdAsync(request.Id!.Value);
                if (entity == null)
                    return new ApiResponse(true, 404, "Không tìm thấy dữ liệu.");

                var actorValidation = _aiChatLimitService.ValidateActor(request.CurrentUserId, request.GuestKey);
                if (actorValidation != null)
                    return actorValidation;

                if (!_aiChatLimitService.HasSessionAccess(entity, request.CurrentUserId, request.GuestKey))
                    return _aiChatLimitService.CreateSessionAccessDeniedResponse();

                _messageRepository.DeleteByQuery(x => x.SessionId == entity.Id);
                _repository.Delete(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("DeleteAiChatSessionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }
}
