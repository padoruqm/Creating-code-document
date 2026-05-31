using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cdg.Application.Features.Reports.Queries
{
    public class GetReportByIdQuery : BaseQuery, IRequest<ApiResponse> { }

    public class GetReportByIdHandler : IRequestHandler<GetReportByIdQuery, ApiResponse>
    {
        private readonly IReportRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetReportByIdHandler(IReportRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository  = repository  ?? throw new ArgumentNullException(nameof(repository));
            _mapper      = mapper      ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork  = unitOfWork  ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetReportByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                Report entity = await _repository.GetByQuery(x => x.Id == request.Id, Specification.Include());

                if (entity == null)
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");

                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<ReportDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetReportByIdHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }
}
