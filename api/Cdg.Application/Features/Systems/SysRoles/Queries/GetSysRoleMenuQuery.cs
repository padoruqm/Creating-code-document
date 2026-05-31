using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cdg.Application.Features.Systems.SysRoles.Queries
{
    public class GetSysRoleMenuQuery : BaseQuery, IRequest<ApiResponse>
    { }
    public class GetSysRoleMenuHandler : IRequestHandler<GetSysRoleMenuQuery, ApiResponse>
    {
        private readonly ISysRoleMenuRepository _repository;
        private readonly ISysMenuRepository _menuRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysRoleMenuHandler(ISysRoleMenuRepository repository, ISysMenuRepository menuRepository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _menuRepository = menuRepository ?? throw new ArgumentNullException(nameof(menuRepository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysRoleMenuQuery request, CancellationToken cancellationToken)
        {
            try
            {
                List<SysMenu> menus = await _menuRepository.GetListByQuery(null, null, s => s.OrderBy(x => x.ParentId).ThenBy(x => x.Order));
                List<SysRoleMenu> permissions = await _repository.GetListByQuery(x => x.RoleId == request.Id, s => s.Include(x => x.Menu), null);
                List<SysRoleMenuDto> permissionDtos = _mapper.Map<List<SysRoleMenuDto>>(permissions);
                List<SysMenuDto> menuDtos = _mapper.Map<List<SysMenuDto>>(menus);
                List<SysRoleMenuDto> result = menuDtos.Select(x =>
                {
                    SysRoleMenuDto? RoleMenuDto = permissionDtos.FirstOrDefault(m => m.MenuId == x.Id);
                    if (RoleMenuDto != null)
                    {
                        RoleMenuDto.IsChecked = true;
                        return RoleMenuDto;
                    }
                    else
                    {
                        return new SysRoleMenuDto()
                        {
                            RoleId = request.Id,
                            MenuId = x.Id,
                            Menu = x,
                        };
                    }
                }).ToList();

                return new ApiResponse(false, 200, "Thao tác thành công!", result.OrderByDescending(x => x.IsChecked), result.Count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysRoleMenuHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }

    }

}
