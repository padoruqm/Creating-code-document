using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Reports.Queries
{
    public class GetReportQuery : BaseQuery, IRequest<ApiResponse>
    {
        public decimal? TypeReport { get; set; }
        public decimal? Period { get; set; }
        public decimal? Year { get; set; }
        public decimal? Status { get; set; }
    }

    public class GetReportHandler : IRequestHandler<GetReportQuery, ApiResponse>
    {
        private readonly IReportRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetReportHandler(IReportRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository  = repository  ?? throw new ArgumentNullException(nameof(repository));
            _mapper      = mapper      ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork  = unitOfWork  ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetReportQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0) request.Take = 20;

                IReadOnlyList<Report> list = await _repository.GetAsync(
                    Specification.Predicate(request),
                    Specification.Order(),
                    Specification.Include(),
                    request.Skip, request.Take);

                int count = await _repository.GetCountAsync(Specification.Predicate(request), null);
                var lst   = _mapper.Map<List<ReportDto>>(list);
                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetReportHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }
}
