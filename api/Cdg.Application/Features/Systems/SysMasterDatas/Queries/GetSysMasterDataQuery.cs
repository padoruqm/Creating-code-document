using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysMasterDatas.Queries
{
    public class GetSysMasterDataQuery : BaseQuery, IRequest<ApiResponse>
    {
        public string? Code { get; set; } = null!;
        public string? Name { get; set; }
        public string? Type { get; set; }
        public string? Value { get; set; }
        public string? Description { get; set; }
        public Guid? ParentId { get; set; }
        public Guid? MainId { get; set; }
        public bool? IsMain { get; set; }
        public bool? IsParent { get; set; }
        public bool? IsActive { get; set; }
        public decimal? Index { get; set; }
    }
    public class GetMasterDatumHandler : IRequestHandler<GetSysMasterDataQuery, ApiResponse>
    {
        private readonly ISysMasterDatumRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public GetMasterDatumHandler(ISysMasterDatumRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {

            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(GetSysMasterDataQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0)
                {
                    request.Take = 10;
                }

                IReadOnlyList<SysMasterDatum> list = await _repository.GetAsync(Specification.Predicate(request), Specification.Order(), (request.IsCombo.HasValue && request.IsCombo.Value) ? null : Specification.Include(), request.Skip, request.Take);
                int count = await _repository.GetCountAsync(Specification.Predicate(request), null);
                List<SysMasterDataDto> lst = new();
                if (list != null && list.Any())
                {
                    lst = _mapper.Map<List<SysMasterDataDto>>(list);
                }

                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetMasterDatumHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
