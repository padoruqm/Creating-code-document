using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysMenus.Queries
{
    public class GetSysMenuTreeQuery : GetSysMenuQuery, IRequest<ApiResponse>
    {
        public Guid? RoleId { get; set; }
    }

    public class GetSysMenuTreeHandler : IRequestHandler<GetSysMenuTreeQuery, ApiResponse>
    {
        private readonly ISysMenuRepository _repository;
        private readonly ISysRoleMenuRepository _roleMenuRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysMenuTreeHandler(ISysMenuRepository repository, ISysRoleMenuRepository roleMenuRepository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _roleMenuRepository = roleMenuRepository ?? throw new ArgumentNullException(nameof(roleMenuRepository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysMenuTreeQuery request, CancellationToken cancellationToken)
        {
            try
            {
                HashSet<Guid> assignedIds = (await _roleMenuRepository.GetListByQuery(q => q.RoleId == request.RoleId)).Select(x => x.MenuId).ToHashSet();
                List<SysMenu> lstMenu = await _repository.GetListByQuery(Specification.Predicate(request), (request.IsCombo.HasValue && request.IsCombo.Value) ? null : Specification.Include(), Specification.Order());
                List<SysMenuDto> lstMenuDto = BuildMenuTree(_mapper.Map<List<SysMenuDto>>(lstMenu), null, assignedIds);
                return new ApiResponse(false, 200, "", lstMenuDto, lstMenuDto.Count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysMenuTreeHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }

        private List<SysMenuDto> BuildMenuTree(List<SysMenuDto>? menus = null, Guid? parentId = null, HashSet<Guid>? assignedIds = null)
        {
            if (menus == null) return new List<SysMenuDto>();

            var children = parentId.HasValue
                ? menus.Where(m => m.ParentId == parentId).OrderBy(m => m.Order)
                : menus.Where(m => !m.ParentId.HasValue).OrderBy(m => m.Module).ThenBy(m => m.Order);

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
