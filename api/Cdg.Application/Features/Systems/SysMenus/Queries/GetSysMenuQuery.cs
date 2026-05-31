using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysMenus.Queries
{
    public class GetSysMenuQuery : BaseQuery, IRequest<ApiResponse>
    {
        public string? Code { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
        public string? Route { get; set; }
        public string? Icon { get; set; }
        public string? Api { get; set; }
        public decimal? Module { get; set; }
        public decimal? Order { get; set; }
        public bool? IsParent { get; set; }
        public bool? IsShow { get; set; }
        public bool? IsCheck { get; set; }
        public bool? IsPermit { get; set; }
        public bool? IsExternal { get; set; }
        public Guid? ParentId { get; set; }
        public string? Target { get; set; }
    }
    public class GetSysMenuHandler : IRequestHandler<GetSysMenuQuery, ApiResponse>
    {
        private readonly ISysMenuRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysMenuHandler(ISysMenuRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysMenuQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0)
                {
                    request.Take = 10;
                }

                IReadOnlyList<SysMenu> list = await _repository.GetAsync(Specification.Predicate(request), 
                    Specification.Order(), (request.IsCombo.HasValue && request.IsCombo.Value) ? null : Specification.Include(), request.Skip, request.Take);
                int count = await _repository.GetCountAsync(Specification.Predicate(request), null);
                List<SysMenuDto> lst = new();
                if (list != null && list.Any())
                {
                    lst = _mapper.Map<List<SysMenuDto>>(list);
                }

                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysMenuHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
