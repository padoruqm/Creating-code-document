using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysRoles.Queries
{
    public class GetSysRoleByIdQuery : BaseQuery, IRequest<ApiResponse>
    { }

    public class GetSysRoleByIdHandler : IRequestHandler<GetSysRoleByIdQuery, ApiResponse>
    {
        private readonly ISysRoleRepository _repository;
        private readonly ISysMenuRepository _menuRepository;
        private readonly ISysPermissionRepository _permissionRepository;
        private readonly ISysFunctionRepository _FunctionRepository;
        private readonly ISysUserRepository _userRepository;
        private readonly ISysUserRoleRepository _userRoleRepository;


        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysRoleByIdHandler(ISysRoleRepository repository, ISysMenuRepository menuRepository, 
            ISysPermissionRepository permissionRepository, ISysUserRepository userRepository, ISysUserRoleRepository userRoleRepository,
             IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _menuRepository = menuRepository ?? throw new ArgumentNullException(nameof(menuRepository));
            _permissionRepository = permissionRepository ?? throw new ArgumentNullException(nameof(permissionRepository));
            _userRepository = userRepository ?? throw new ArgumentNullException(nameof(userRepository));
            _userRoleRepository = userRoleRepository ?? throw new ArgumentNullException(nameof(userRoleRepository));


            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysRoleByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                SysRole entity = await _repository.GetByQuery(x => x.Id == request.Id); 
                SysRoleDto entityDto = _mapper.Map<SysRoleDto>(entity);

                return new ApiResponse(false, 200, "Thao tác thành công!", entityDto, 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysRoleByIdHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
