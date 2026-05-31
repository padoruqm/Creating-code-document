using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysRoleMenus.Queries
{
    public class GetSysRoleMenuByMenuQuery : GetSysRoleMenuQuery, IRequest<ApiResponse>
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
    public class GetSysRoleMenuByMenuHandler : IRequestHandler<GetSysRoleMenuByMenuQuery, ApiResponse>
    {
        private readonly ISysRoleMenuRepository _repository;
        private readonly ISysMenuRepository _menuRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysRoleMenuByMenuHandler(ISysRoleMenuRepository repository, ISysMenuRepository menuRepository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _menuRepository = menuRepository ?? throw new ArgumentNullException(nameof(menuRepository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysRoleMenuByMenuQuery request, CancellationToken cancellationToken)
        {
            try
            {
                HashSet<Guid> assignedIds = (await _repository.GetListByQuery(Specification.Predicate(request))).Select(x => x.MenuId).Distinct().ToHashSet();
                List<SysMenu> menus = await _menuRepository.GetListByQuery(null);
                List<SysMenuDto> result = BuildMenuTree(_mapper.Map<List<SysMenuDto>>(menus), null, assignedIds);
                return new ApiResponse(false, 200, "Thao tác thành công!", result, result.Count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysMenuByRoleMenuHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
        private List<SysMenuDto> BuildMenuTree(List<SysMenuDto>? menus = null, Guid? parentId = null, HashSet<Guid>? assignedIds = null)
        {
            if (menus == null) return new List<SysMenuDto>();

            var children = parentId.HasValue
                ? menus.Where(m => m.ParentId == parentId).OrderBy(m => m.Order)
                : menus.Where(m => !m.ParentId.HasValue).OrderByDescending(m => m.Module).ThenBy(m => m.Order);

            return children
                .Select(m =>
                {
                    m.IsChecked = assignedIds?.Contains(m.Id) ?? false;
                    m.InverseParent = BuildMenuTree(menus, m.Id, assignedIds);
                    return m;
                })
                .Where(m => m.IsParent != true || m.InverseParent?.Any() == true)
                .ToList();
        }
    }

}
