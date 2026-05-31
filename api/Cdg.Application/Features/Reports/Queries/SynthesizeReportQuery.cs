using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Reports.Queries
{
    public class SynthesizeReportQuery : BaseQuery, IRequest<ApiResponse>
    {
        public int  TypeReport { get; set; }
        public int? Period     { get; set; }
        public int  Year       { get; set; }
    }

    public class SynthesizeReportQueryValidator : AbstractValidator<SynthesizeReportQuery>
    {
        public SynthesizeReportQueryValidator()
        {
            RuleFor(x => x.TypeReport).GreaterThan(0).WithMessage("Vui lòng chọn loại báo cáo.");
            RuleFor(x => x.Year).GreaterThan(0).WithMessage("Vui lòng chọn năm.");
            RuleFor(x => x.Period)
                .NotNull().WithMessage("Vui lòng chọn kỳ.")
                .When(x => x.TypeReport == 1 || x.TypeReport == 2);
        }
    }

    public class SynthesizeReportQueryHandler : IRequestHandler<SynthesizeReportQuery, ApiResponse>
    {
        private readonly IReportRepository _repository;
        private readonly IUnitOfWork       _unitOfWork;

        public SynthesizeReportQueryHandler(IReportRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork  ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(SynthesizeReportQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var (from, to) = Specification.GetDateRange(request.TypeReport, request.Period, request.Year);

                var (totalSessions, newSessions, guestSessions, loggedInSessions, totalMessages, totalFiles, totalUsers, newUsers, totalContacts, totalDatasets) 
                    = await _repository.GetSynthesizeStatsAsync(from, to, cancellationToken);

                var details = new List<object>
                {
                    new { Indicator = "NewSessions",      IndicatorName = "Phiên làm việc mới trong kỳ",    Value = newSessions,      Unit = "phiên", OrderIndex = 1 },
                    new { Indicator = "GuestSessions",    IndicatorName = "Phiên khách (chưa đăng nhập)",    Value = guestSessions,    Unit = "phiên", OrderIndex = 2 },
                    new { Indicator = "LoggedInSessions", IndicatorName = "Phiên đã đăng nhập",              Value = loggedInSessions, Unit = "phiên", OrderIndex = 3 },
                    new { Indicator = "TotalSessions",    IndicatorName = "Tổng phiên làm việc tích lũy",    Value = totalSessions,    Unit = "phiên", OrderIndex = 4 },
                    new { Indicator = "TotalMessages",    IndicatorName = "Tổng tin nhắn AI trong kỳ",       Value = totalMessages,    Unit = "tin",   OrderIndex = 5 },
                    new { Indicator = "TotalFiles",       IndicatorName = "Tổng file đã xử lý trong kỳ",     Value = totalFiles,       Unit = "file",  OrderIndex = 6 },
                    new { Indicator = "NewUsers",         IndicatorName = "Người dùng mới đăng ký trong kỳ", Value = newUsers,         Unit = "người", OrderIndex = 7 },
                    new { Indicator = "TotalUsers",       IndicatorName = "Tổng người dùng tích lũy",        Value = totalUsers,       Unit = "người", OrderIndex = 8 },
                    new { Indicator = "TotalContacts",    IndicatorName = "Liên hệ nhận trong kỳ",           Value = totalContacts,    Unit = "lượt",  OrderIndex = 9 },
                    new { Indicator = "TotalDatasets",    IndicatorName = "Tổng dataset AI tích lũy",        Value = totalDatasets,    Unit = "bộ",    OrderIndex = 10 },
                };

                return new ApiResponse(false, 200, "Tổng hợp thành công!", details);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SynthesizeReportQueryHandler", ex);
                return new ApiResponse(true, 101, "Lỗi khi tổng hợp số liệu.");
            }
        }
    }
}
