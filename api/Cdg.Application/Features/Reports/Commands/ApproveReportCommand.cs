using Cdg.Application.Services.Interfaces;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Reports.Commands
{
    public class ApproveReportCommand : BaseCommand, IRequest<ApiResponse>
    {
        public List<Guid> Ids { get; set; } = new();
    }

    public class ApproveReportValidator : AbstractValidator<ApproveReportCommand>
    {
        public ApproveReportValidator()
        {
            RuleFor(x => x.Ids).NotEmpty().WithMessage("Danh sách báo cáo không được rỗng.");
        }
    }

    public class ApproveReportHandler : IRequestHandler<ApproveReportCommand, ApiResponse>
    {
        private readonly IReportRepository    _repository;
        private readonly ISysUserRepository   _userRepository;
        private readonly INotificationCreator _notifier;
        private readonly IUnitOfWork          _unitOfWork;

        public ApproveReportHandler(
            IReportRepository    repository,
            ISysUserRepository   userRepository,
            INotificationCreator notifier,
            IUnitOfWork          unitOfWork)
        {
            _repository     = repository     ?? throw new ArgumentNullException(nameof(repository));
            _userRepository = userRepository ?? throw new ArgumentNullException(nameof(userRepository));
            _notifier       = notifier       ?? throw new ArgumentNullException(nameof(notifier));
            _unitOfWork     = unitOfWork     ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(ApproveReportCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var errors    = new List<string>();
                var notifyIds = new List<Guid>();

                foreach (var id in request.Ids)
                {
                    Report entity = await _repository.GetByIdAsync(id);
                    if (entity == null)      { errors.Add($"{id}: Dữ liệu không tồn tại.");                      continue; }
                    if (entity.Status != 1)  { errors.Add($"{entity.Name}: Chỉ duyệt được báo cáo đã nộp.");    continue; }

                    entity.Status   = 2;
                    entity.UpdateAt = DateTime.UtcNow;
                    entity.UpdateBy = request.CurrentUserId;
                    _repository.Update(entity);

                    if (entity.CreatedBy != null)
                        notifyIds.Add(entity.CreatedBy);
                }

                await _unitOfWork.SaveChangesAsync();

                // Thông báo cho người tạo báo cáo
                var distinctNotify = notifyIds.Distinct().ToList();
                if (distinctNotify.Any())
                {
                    await _notifier.CreateForManyAsync(
                        userIds  : distinctNotify,
                        title    : "Báo cáo đã được phê duyệt",
                        content  : $"{request.Ids.Count} báo cáo của bạn đã được phê duyệt.",
                        path     : "/manage/report",
                        module   : "Report",
                        createdBy: request.CurrentUserId
                    );
                }

                if (errors.Any())
                    return new ApiResponse(true, 101, string.Join("; ", errors));

                return new ApiResponse(false, 200, "Phê duyệt báo cáo thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("ApproveReportHandler", ex);
                return new ApiResponse(true, 101, "Lỗi khi phê duyệt báo cáo.");
            }
        }
    }
}
