using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.Notifycations.Commands
{
    public class SaveIsReadCommand : BaseCommand, IRequest<ApiResponse>
    {
    }

    public class SaveIsReadHandler : IRequestHandler<SaveIsReadCommand, ApiResponse>
    {
        private readonly INotifycationRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public SaveIsReadHandler(INotifycationRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(SaveIsReadCommand request, CancellationToken cancellationToken)
        {
            try
            {
                Notifycation entity = await _repository.GetByQuery(x => x.Id == request.Id!.Value && x.UserId == request.CurrentUserId!.Value);
                if (entity == null)
                    return new ApiResponse(true, 101, "Thông báo không tồn tại.");

                entity.IsRead = true;

                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveIsReadHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
