using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using Microsoft.EntityFrameworkCore;
namespace Cdg.Application.Features.Systems.SysMenus.Queries
{
    public class GetSysMenuByIdQuery : BaseQuery, IRequest<ApiResponse>
    { }

    public class GetSysMenuByIdHandler : IRequestHandler<GetSysMenuByIdQuery, ApiResponse>
    {
        private readonly ISysMenuRepository _repository;
        private readonly ISysRoleRepository _roleRepository;
        private readonly ISysRoleMenuRepository _roleMenuRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysMenuByIdHandler(ISysMenuRepository repository, ISysRoleRepository roleRepository, ISysRoleMenuRepository roleMenuRepository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _roleRepository = roleRepository ?? throw new ArgumentNullException(nameof(roleRepository));
            _roleMenuRepository = roleMenuRepository ?? throw new ArgumentNullException(nameof(roleMenuRepository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysMenuByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                List<SysRole> roles = await _roleRepository.GetListByQuery(null, null, null);
                List<SysRoleDto> roleDtos = _mapper.Map<List<SysRoleDto>>(roles);
                SysMenu entity = await _repository.GetByQuery(x => x.Id == request.Id, 
                    s => s.Include(x => x.Parent).Include(x => x.SysRoleMenus).ThenInclude(t => t.Role));
                SysMenuDto entityDto = _mapper.Map<SysMenuDto>(entity);
                List<SysRoleMenuDto> roleMenuDtos = _mapper.Map<List<SysRoleMenuDto>>(entity.SysRoleMenus);
                if (entity != null)
                {
                    entityDto.SysRoleMenus = roleDtos.Select(item =>
                    {
                        SysRoleMenuDto? role = roleMenuDtos.FirstOrDefault(m => m.RoleId == item.Id);
                        if (role != null)
                        {
                            role.IsChecked = true;
                            role.Role = item;
                            return role;
                        }
                        else
                        {
                            return new SysRoleMenuDto
                            {
                                MenuId = request.Id.HasValue ? request.Id.Value : item.Id,
                                RoleId = item.Id,
                                Role = item,
                                IsChecked = false
                            };
                        }
                    }).ToList();
                }
                return new ApiResponse(false, 200, "Thao tác thành công!", entityDto, 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysMenuByIdHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
