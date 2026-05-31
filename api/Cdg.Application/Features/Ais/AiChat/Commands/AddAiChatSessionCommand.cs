using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Ais.AiChat.Commands
{
    public class AddAiChatSessionCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? UserId { get; set; }
        public Guid? GuestKey { get; set; }
        public string? Title { get; set; }
    }

    public class AddAiChatSessionHandler : IRequestHandler<AddAiChatSessionCommand, ApiResponse>
    {
        private readonly IAiChatSessionRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public AddAiChatSessionHandler(IAiChatSessionRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(AddAiChatSessionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if (!request.CurrentUserId.HasValue && (!request.GuestKey.HasValue || request.GuestKey == Guid.Empty))
                    return new ApiResponse(true, 400, "Thiếu GuestKey cho người dùng chưa đăng nhập.");

                var entity = new AiChatSession
                {
                    Id = Guid.NewGuid(),
                    UserId = request.CurrentUserId,
                    GuestKey = request.CurrentUserId.HasValue ? null : request.GuestKey,
                    Title = string.IsNullOrEmpty(request.Title) ? "New Chat" : request.Title,
                    CreatedAt = DateTime.UtcNow
                };

                _repository.Add(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<AiChatSessionDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("AddAiChatSessionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
