using Cdg.Application.Services.Interfaces;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Reports.Commands
{
    public class SubmitReportCommand : BaseCommand, IRequest<ApiResponse>
    {
        public List<Guid> Ids          { get; set; } = new();
    }

    public class SubmitReportValidator : AbstractValidator<SubmitReportCommand>
    {
        public SubmitReportValidator()
        {
            RuleFor(x => x.Ids).NotEmpty().WithMessage("Danh sách báo cáo không được rỗng.");
        }
    }

    public class SubmitReportHandler : IRequestHandler<SubmitReportCommand, ApiResponse>
    {
        private readonly IReportRepository       _repository;
        private readonly IReportDetailRepository _detailRepository;
        private readonly ISysUserRepository      _userRepository;
        private readonly INotificationCreator    _notifier;
        private readonly IUnitOfWork             _unitOfWork;

        public SubmitReportHandler(
            IReportRepository       repository,
            IReportDetailRepository detailRepository,
            ISysUserRepository      userRepository,
            INotificationCreator    notifier,
            IUnitOfWork             unitOfWork)
        {
            _repository       = repository       ?? throw new ArgumentNullException(nameof(repository));
            _detailRepository = detailRepository ?? throw new ArgumentNullException(nameof(detailRepository));
            _userRepository   = userRepository   ?? throw new ArgumentNullException(nameof(userRepository));
            _notifier         = notifier         ?? throw new ArgumentNullException(nameof(notifier));
            _unitOfWork       = unitOfWork        ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(SubmitReportCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var errors = new List<string>();

                foreach (var id in request.Ids)
                {
                    Report entity = await _repository.GetByIdAsync(id);
                    if (entity == null)        { errors.Add($"{id}: Dữ liệu không tồn tại.");          continue; }
                    if (entity.Status == 1)    { errors.Add($"{entity.Name}: Đã được nộp trước đó."); continue; }
                    if (entity.Status == -1)   { errors.Add($"{entity.Name}: Đã hủy, không thể nộp."); continue; }

                    var details = await _detailRepository.GetAsync(x => x.ReportId == entity.Id, null, null, 0, 100);
                    if (!details.Any())        { errors.Add($"{entity.Name}: Chưa có số liệu, vui lòng tổng hợp trước."); continue; }

                    entity.Status      = 1;
                    entity.SubmittedAt = DateTime.UtcNow;
                    entity.SubmittedBy = request.CurrentUserId;
                    entity.UpdateAt    = DateTime.UtcNow;
                    entity.UpdateBy    = request.CurrentUserId;
                    _repository.Update(entity);
                }

                await _unitOfWork.SaveChangesAsync();

                // Thông báo cho người nộp
                if (request.CurrentUserId.HasValue)
                {
                    await _notifier.CreateAsync(
                        userId   : request.CurrentUserId.Value,
                        title    : "Nộp báo cáo thành công",
                        content  : $"Đã nộp {request.Ids.Count} báo cáo.",
                        path     : "/manage/report",
                        module   : "Report",
                        createdBy: request.CurrentUserId
                    );
                }

                // Thông báo cho admin
                var admins = await _userRepository.GetAsync(
                    x => x.IsAdmin == true && x.IsLock == false, null, null, 0, 100);
                var adminIds = admins
                    .Where(a => a.Id != request.CurrentUserId)
                    .Select(a => a.Id).ToList();

                if (adminIds.Any())
                {
                    await _notifier.CreateForManyAsync(
                        userIds  : adminIds,
                        title    : "Có báo cáo mới được nộp",
                        content  : $"Vừa có {request.Ids.Count} báo cáo được nộp.",
                        path     : "/manage/report",
                        module   : "Report",
                        createdBy: request.CurrentUserId
                    );
                }

                if (errors.Any())
                    return new ApiResponse(true, 101, string.Join("; ", errors));

                return new ApiResponse(false, 200, "Nộp báo cáo thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SubmitReportHandler", ex);
                return new ApiResponse(true, 101, "Lỗi khi nộp báo cáo.");
            }
        }
    }
}
