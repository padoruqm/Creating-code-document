using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysNews.Queries
{
    public class GetSysNewQuery : BaseQuery, IRequest<ApiResponse>
    {
        public Guid? MasterDataId { get; set; }
        public bool? IsTypical { get; set; }
        public bool? IsShow { get; set; }
        public bool? IsCheck { get; set; }
        public bool? IsCensor { get; set; }
    }

    public class GetSysNewHandler : IRequestHandler<GetSysNewQuery, ApiResponse>
    {
        private readonly ISysNewRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysNewHandler(ISysNewRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysNewQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0) request.Take = 10;

                IReadOnlyList<SysNew> list = await _repository.GetAsync(
                    Specification.Predicate(request),
                    Specification.Order(),
                    (request.IsCombo.HasValue && request.IsCombo.Value) ? null : Specification.Include(),
                    request.Skip, request.Take);
                int count = await _repository.GetCountAsync(Specification.Predicate(request), null);

                List<SysNewDto> lst = list?.Any() == true ? _mapper.Map<List<SysNewDto>>(list) : new();
                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysNewHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }
}
