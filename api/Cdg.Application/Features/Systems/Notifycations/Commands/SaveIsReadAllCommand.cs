using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.Notifycations.Commands
{
    public class SaveIsReadAllCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? UserId { get; set; }
    }

    public class SaveIsReadAllHandler : IRequestHandler<SaveIsReadAllCommand, ApiResponse>
    {
        private readonly INotifycationRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public SaveIsReadAllHandler(INotifycationRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(SaveIsReadAllCommand request, CancellationToken cancellationToken)
        {
            try
            {
                List<Notifycation> entity = await _repository.GetListByQuery(x => x.UserId == request.CurrentUserId!.Value);
                entity = entity.Select(x =>
                {
                    x.IsRead = true;
                    return x;
                }).ToList();

                _repository.UpdateRange(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveIsReadAllHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
