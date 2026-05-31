using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysMenus.Queries
{
    public class GetSysMenuByCurrentUserIdQuery : BaseQuery, IRequest<ApiResponse>
    { }
    public class GetSysMenuByCurrentUserIdHandler : IRequestHandler<GetSysMenuByCurrentUserIdQuery, ApiResponse>
    {
        private readonly ISysMenuRepository _repository;
        private readonly ISysUserRepository _userRepository;
        private readonly ISysUserRoleRepository _userRoleRepository;
        private readonly ISysRoleMenuRepository _roleMenuRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysMenuByCurrentUserIdHandler(ISysMenuRepository repository, ISysUserRepository userRepository,
             ISysUserRoleRepository userRoleRepository, ISysRoleMenuRepository roleMenuRepository,
             IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _userRepository = userRepository ?? throw new ArgumentNullException(nameof(userRepository));
            _userRoleRepository = userRoleRepository ?? throw new ArgumentNullException(nameof(userRoleRepository));
            _roleMenuRepository = roleMenuRepository ?? throw new ArgumentNullException(nameof(roleMenuRepository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysMenuByCurrentUserIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                List<Guid> idsRole = (await _userRoleRepository.GetListByQuery(q => q.UserId == request.CurrentUserId!.Value)).Select(s => s.RoleId).ToList();
                List<Guid> idsMenu = (await _roleMenuRepository.GetListByQuery(q => idsRole.Contains(q.RoleId) && q.Get)).Select(s => s.MenuId).ToList();
                List<SysMenu> Menus = await _repository.GetListByQuery(q => q.IsShow && ((idsMenu.Contains(q.Id) && q.IsPermit) || q.IsParent), null, o => o.OrderByDescending(x => x.Module).ThenBy(x => x.Order));
                List<SysMenuDto> lst = Menus.Any() ? _mapper.Map<List<SysMenuDto>>(Menus) : new List<SysMenuDto>();
                List<SysMenuDto> result = BuildMenuTree(lst, null);
                return new ApiResponse(false, 200, "Thao tác thành công!", result, result.Count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysMenuByCurrentUserIdHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
        private List<SysMenuDto> BuildMenuTree(List<SysMenuDto>? menus = null, Guid? parentId = null)
        {
            if (menus == null) return new List<SysMenuDto>();

            var children = parentId.HasValue
                ? menus.Where(m => m.ParentId == parentId).OrderBy(m => m.Order)
                : menus.Where(m => !m.ParentId.HasValue).OrderBy(m => m.Module).ThenBy(m => m.Order);

            return children
                .Select(m =>
                {
                    m.InverseParent = BuildMenuTree(menus, m.Id);
                    return m;
                })
                .Where(m => m.IsParent != true || m.InverseParent?.Any() == true)
                .ToList();
        }
    }

}
