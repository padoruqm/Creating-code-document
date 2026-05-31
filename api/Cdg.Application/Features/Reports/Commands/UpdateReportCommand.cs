using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Reports.Commands
{
    public class UpdateReportCommand : AddReportCommand, IRequest<ApiResponse> { }

    public class UpdateReportValidator : AbstractValidator<UpdateReportCommand>
    {
        private readonly IReportRepository _repository;
        public UpdateReportValidator(IReportRepository repository)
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

    public class UpdateReportHandler : IRequestHandler<UpdateReportCommand, ApiResponse>
    {
        private readonly IReportRepository _repository;
        private readonly IReportDetailRepository _detailRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public UpdateReportHandler(IReportRepository repository, IReportDetailRepository detailRepository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository       = repository       ?? throw new ArgumentNullException(nameof(repository));
            _detailRepository = detailRepository ?? throw new ArgumentNullException(nameof(detailRepository));
            _mapper           = mapper           ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork       = unitOfWork       ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(UpdateReportCommand request, CancellationToken cancellationToken)
        {
            try
            {
                Report entity  = await _repository.GetByIdAsync(request.Id);
                if (entity == null)
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                if (entity.Status == 1)
                    return new ApiResponse(true, 101, "Báo cáo đã nộp, không thể chỉnh sửa.");

                _mapper.Map(request, entity);
                entity.UpdateBy = request.CurrentUserId!.Value;
                entity.UpdateAt = DateTime.UtcNow;

                _repository.Update(entity);

                _detailRepository.DeleteByQuery(x => x.ReportId == entity.Id);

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
                return new ApiResponse(false, 200, "Cập nhật thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateReportHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
