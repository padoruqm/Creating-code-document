using Cdg.Application.Services.Interfaces;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Reports.Commands
{
    public class CancelReportCommand : BaseCommand, IRequest<ApiResponse>
    {
        public List<Guid> Ids          { get; set; } = new();
    }

    public class CancelReportValidator : AbstractValidator<CancelReportCommand>
    {
        public CancelReportValidator()
        {
            RuleFor(x => x.Ids).NotEmpty().WithMessage("Danh sách báo cáo không được rỗng.");
        }
    }

    public class CancelReportHandler : IRequestHandler<CancelReportCommand, ApiResponse>
    {
        private readonly IReportRepository    _repository;
        private readonly INotificationCreator _notifier;
        private readonly IUnitOfWork          _unitOfWork;

        public CancelReportHandler(
            IReportRepository    repository,
            INotificationCreator notifier,
            IUnitOfWork          unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _notifier   = notifier   ?? throw new ArgumentNullException(nameof(notifier));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(CancelReportCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var errors    = new List<string>();
                var notifyMap = new Dictionary<Guid, string>(); // createdBy → reportName

                foreach (var id in request.Ids)
                {
                    Report entity = await _repository.GetByIdAsync(id);
                    if (entity == null)      { errors.Add($"{id}: Dữ liệu không tồn tại.");       continue; }
                    if (entity.Status == -1) { errors.Add($"{entity.Name}: Đã hủy trước đó.");    continue; }

                    if ( entity.CreatedBy != request.CurrentUserId)
                        notifyMap.TryAdd(entity.CreatedBy, entity.Name);

                    entity.Status   = -1;
                    entity.UpdateAt = DateTime.UtcNow;
                    entity.UpdateBy = request.CurrentUserId;
                    _repository.Update(entity);
                }

                await _unitOfWork.SaveChangesAsync();

                // Thông báo cho người tạo (nếu khác người hủy)
                if (notifyMap.Any())
                {
                    await _notifier.CreateForManyAsync(
                        userIds  : notifyMap.Keys.ToList(),
                        title    : "Báo cáo đã bị hủy",
                        content  : $"{request.Ids.Count} báo cáo đã bị hủy.",
                        path     : "/manage/report",
                        module   : "Report",
                        createdBy: request.CurrentUserId
                    );
                }

                if (errors.Any())
                    return new ApiResponse(true, 101, string.Join("; ", errors));

                return new ApiResponse(false, 200, "Hủy báo cáo thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("CancelReportHandler", ex);
                return new ApiResponse(true, 101, "Lỗi khi hủy báo cáo.");
            }
        }
    }
}
