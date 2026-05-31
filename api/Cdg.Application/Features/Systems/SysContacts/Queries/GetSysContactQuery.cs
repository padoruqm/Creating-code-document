using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysContacts.Queries
{
    public class GetSysContactQuery : BaseQuery, IRequest<ApiResponse>
    {
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public decimal? Topic { get; set; }
    }

    public class GetSysContactHandler : IRequestHandler<GetSysContactQuery, ApiResponse>
    {
        private readonly ISysContactRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysContactHandler(ISysContactRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysContactQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0) request.Take = 10;

                IReadOnlyList<SysContact> list = await _repository.GetAsync(
                    Specification.Predicate(request),
                    Specification.Order(),
                    Specification.Include(),
                    request.Skip, request.Take);

                int count = await _repository.GetCountAsync(Specification.Predicate(request), null);

                List<SysContactDto> lst = new();
                if (list != null && list.Any())
                    lst = _mapper.Map<List<SysContactDto>>(list);

                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysContactHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }
}
