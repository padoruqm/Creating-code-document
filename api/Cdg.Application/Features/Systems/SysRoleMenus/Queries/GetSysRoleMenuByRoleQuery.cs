using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysRoleMenus.Queries
{
    public class GetSysRoleMenuByRoleQuery : GetSysRoleMenuQuery, IRequest<ApiResponse>
    {
        public string? Code { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
    }
    public class GetSysRoleMenuByRoleHandler : IRequestHandler<GetSysRoleMenuByRoleQuery, ApiResponse>
    {
        private readonly ISysRoleMenuRepository _repository;
        private readonly ISysRoleRepository _roleRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysRoleMenuByRoleHandler(ISysRoleMenuRepository repository, ISysRoleRepository roleRepository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _roleRepository = roleRepository ?? throw new ArgumentNullException(nameof(roleRepository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysRoleMenuByRoleQuery request, CancellationToken cancellationToken)
        {
            try
            {
                List<SysRole> roles = await _roleRepository.GetListByQuery(null);
                HashSet<Guid> assignedIds = (await _repository.GetListByQuery(Specification.Predicate(request))).Select(x => x.MenuId).Distinct().ToHashSet();
                List<SysRoleDto> result = _mapper.Map<List<SysRoleDto>>(roles); 
                MarkChecked(result, assignedIds);
                return new ApiResponse(false, 200, "Thao tác thành công!", result, result.Count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysRoleMenuByRoleHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
        private void MarkChecked(List<SysRoleDto> menus, HashSet<Guid> assignedIds)
        {
            foreach (var menu in menus)
            {
                menu.IsChecked = assignedIds.Contains(menu.Id);
            }
        }
    }

}
