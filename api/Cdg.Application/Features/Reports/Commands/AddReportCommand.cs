using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Reports.Commands
{
    public class SaveReportDetailCommand
    {
        public string? Indicator { get; set; }
        public string? IndicatorName { get; set; }
        public decimal? Value { get; set; }
        public string? Unit { get; set; }
        public string? Note { get; set; }
        public decimal? OrderIndex { get; set; }
    }

    public class AddReportCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? Code { get; set; }
        public string? Name { get; set; }
        public decimal TypeReport { get; set; }
        public decimal? Period { get; set; }
        public decimal Year { get; set; }
        public string? Note { get; set; }
        public List<SaveReportDetailCommand> ReportDetails { get; set; } = new();
    }

    public class AddReportValidator : AbstractValidator<AddReportCommand>
    {
        private readonly IReportRepository _repository;
        public AddReportValidator(IReportRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).CustomAsync(async (p, context, cancellation) =>
            {
                if (string.IsNullOrEmpty(p.Name))
                    context.AddFailure(new ValidationFailure("Name", "Bạn chưa nhập tên báo cáo."));
                if (p.TypeReport <= 0)
                    context.AddFailure(new ValidationFailure("TypeReport", "Bạn chưa chọn loại báo cáo."));
                if ((p.TypeReport == 1 || p.TypeReport == 2) && (!p.Period.HasValue || p.Period <= 0))
                    context.AddFailure(new ValidationFailure("Period", "Bạn chưa chọn kỳ báo cáo."));
                if (p.Year <= 0)
                    context.AddFailure(new ValidationFailure("Year", "Năm không hợp lệ."));
                if (p.TypeReport > 0 && p.Year > 0 && await _repository.ExistsAsync(x => x.Id != p.Id && x.TypeReport == p.TypeReport
                        && x.Period == p.Period && x.Year == p.Year))
                    context.AddFailure(new ValidationFailure("TypeReport", "Báo cáo kỳ này đã tồn tại."));
            });
        }
    }

    public class AddReportHandler : IRequestHandler<AddReportCommand, ApiResponse>
    {
        private readonly IReportRepository _repository;
        private readonly IReportDetailRepository _detailRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public AddReportHandler(IReportRepository repository, IReportDetailRepository detailRepository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository       = repository       ?? throw new ArgumentNullException(nameof(repository));
            _detailRepository = detailRepository ?? throw new ArgumentNullException(nameof(detailRepository));
            _mapper           = mapper           ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork       = unitOfWork       ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(AddReportCommand request, CancellationToken cancellationToken)
        {
            try
            {
                Report entity  = _mapper.Map<Report>(request);
                entity.Id        = Guid.NewGuid();
                entity.Status    = 0; // Nháp
                entity.CreatedBy = request.CurrentUserId!.Value;
                entity.CreatedAt = DateTime.UtcNow;

                _repository.Add(entity);

                if (request.ReportDetails.Any())
                {
                    var details = request.ReportDetails.Select(x => new ReportDetail
                    {
                        Id            = Guid.NewGuid(),
                        ReportId      = entity.Id,
                        Indicator     = x.Indicator ?? string.Empty,
                        IndicatorName = x.IndicatorName ?? string.Empty,
                        Value         = x.Value,
                        Unit          = x.Unit,
                        Note          = x.Note,
                        OrderIndex    = x.OrderIndex
                    }).ToList();

                    _detailRepository.AddRange(details);
                }

                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thêm mới thành công!", entity.Id, 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("AddReportHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
