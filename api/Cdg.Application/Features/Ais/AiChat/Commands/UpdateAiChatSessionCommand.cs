using AutoMapper;
using Cdg.Application.Services.Interfaces;
using Cdg.Core;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Ais.AiChat.Commands
{
    public class UpdateAiChatSessionCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? GuestKey { get; set; }
        public string? Title { get; set; }
    }

    public class UpdateAiChatSessionHandler : IRequestHandler<UpdateAiChatSessionCommand, ApiResponse>
    {
        private readonly IAiChatSessionRepository _repository;
        private readonly IAiChatLimitService _aiChatLimitService;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public UpdateAiChatSessionHandler(
            IAiChatSessionRepository repository,
            IAiChatLimitService aiChatLimitService,
            IMapper mapper,
            IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _aiChatLimitService = aiChatLimitService ?? throw new ArgumentNullException(nameof(aiChatLimitService));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(UpdateAiChatSessionCommand request, CancellationToken cancellationToken)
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

                entity.Title = request.Title ?? entity.Title;
                entity.UpdateAt = DateTime.UtcNow;

                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<AiChatSessionDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateAiChatSessionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
