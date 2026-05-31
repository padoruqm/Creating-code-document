using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUsers.Queries
{
    public class GetSysUserByIdQuery : BaseQuery, IRequest<ApiResponse>
    { }

    public class GetSysUserByIdHandler : IRequestHandler<GetSysUserByIdQuery, ApiResponse>
    {
        private readonly ISysUserRepository _repository;
        private readonly ISysRoleRepository _roleRepository;
        private readonly ISysUserRoleRepository _userRoleRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysUserByIdHandler(ISysUserRepository repository, ISysRoleRepository roleRepository, ISysUserRoleRepository userRoleRepository,
            IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _roleRepository = roleRepository ?? throw new ArgumentNullException(nameof(roleRepository));
            _userRoleRepository = userRoleRepository ?? throw new ArgumentNullException(nameof(userRoleRepository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
            _unitOfWork = unitOfWork;
        }

        public async Task<ApiResponse> Handle(GetSysUserByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                SysUser entity = await _repository.GetByQuery(x => x.Id == request.Id, null);
                SysUserDto entityDto = _mapper.Map<SysUserDto>(entity);

                entity.SysUserRoles = await _userRoleRepository.GetListByQuery(x => x.UserId == request.Id); ;
                List<SysRole> roles = await _roleRepository.GetListByQuery(null, null, null);
                List<SysRoleDto> roleDtos = _mapper.Map<List<SysRoleDto>>(roles);
                List<SysUserRoleDto> userRoleDtos = _mapper.Map<List<SysUserRoleDto>>(entity.SysUserRoles);
                if (entity != null)
                {
                    entityDto.SysUserRoles = roleDtos.Select(item =>
                    {
                        SysUserRoleDto? role = userRoleDtos.FirstOrDefault(m => m.RoleId == item.Id);
                        if (role != null)
                        {
                            role.IsChecked = true;
                            role.Role = item;
                            return role;
                        }
                        else
                        {
                            return new SysUserRoleDto
                            {
                                UserId = request.Id.HasValue ? request.Id.Value : item.Id,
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
                await _unitOfWork.LogErrorAsync("GetSysUserByIdHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
