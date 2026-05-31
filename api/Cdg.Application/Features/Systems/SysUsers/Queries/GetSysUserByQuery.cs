using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using System.Linq.Expressions;

namespace Cdg.Application.Features.Systems.SysUsers.Queries
{
    public class GetSysUserQuery : BaseQuery, IRequest<ApiResponse>
    {
        public string? UserName { get; set; } = null!;
        public string? HashPassword { get; set; } = null!;
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public string? FullName { get; set; }
        public string? AvatarUrl { get; set; }
        public bool? IsLock { get; set; }
        public bool? IsActive { get; set; }
        public bool? IsAdmin { get; set; }
        public DateOnly? Birthday { get; set; }
        public bool? SexId { get; set; }
        public string? Address { get; set; }
        public Guid? SiteId { get; set; }
        public string? SitePath { get; set; }
        public Guid? RoleId { get; set; }
        public Guid? PermissionId { get; set; }
    }
    public class GetSysUserHandler : IRequestHandler<GetSysUserQuery, ApiResponse>
    {
        private readonly ISysUserRepository _repository;
        private readonly ISysUserRoleRepository _userRoleRepository;
        private readonly ISysUserPermissionRepository _userPermissionRepository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public GetSysUserHandler(ISysUserRepository repository, IMapper mapper, IUnitOfWork unitOfWork, ISysUserRoleRepository userRoleRepository, ISysUserPermissionRepository userPermissionRepository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
            _userRoleRepository = userRoleRepository ?? throw new ArgumentNullException(nameof(userRoleRepository));
            _userPermissionRepository = userPermissionRepository ?? throw new ArgumentNullException(nameof(userPermissionRepository));
        }
        public async Task<ApiResponse> Handle(GetSysUserQuery request, CancellationToken cancellationToken)
        {
            try
            {
                Expression<Func<SysUser, bool>> predicate = Apply(request);
                if (request.Take == 0) request.Take = 20;
                Func<IQueryable<SysUser>, IOrderedQueryable<SysUser>> orderBy = o
                    => o.OrderByDescending(x => x.CreatedAt);
                var list = await _repository.GetAsync(predicate, orderBy, null, request.Skip, request.Take);
                int count = await _repository.GetCountAsync(predicate, null);
                List<SysUserDto> lst = new List<SysUserDto>();
                if (list != null && list.Count > 0)
                    lst = _mapper.Map<List<SysUserDto>>(list);

                if (request.RoleId.HasValue)
                {
                    var assigned = await _userRoleRepository.GetListByQuery(x => x.RoleId == request.RoleId) ?? [];
                    var assignedIds = assigned.Select(x => x.UserId).ToHashSet();
                    lst = lst.Select(x => { if (assignedIds.Contains(x.Id)) x.IsChecked = true; return x; })
                             .OrderByDescending(x => x.IsChecked).ToList();
                }
                if (request.PermissionId.HasValue)
                {
                    var assigned = await _userPermissionRepository.GetListByQuery(x => x.PermissionId == request.PermissionId) ?? [];
                    var assignedIds = assigned.Select(x => x.UserId).ToHashSet();
                    lst = lst.Select(x => { if (assignedIds.Contains(x.Id)) x.IsChecked = true; return x; })
                             .OrderByDescending(x => x.IsChecked).ToList();
                }

                return new ApiResponse(false, 200, string.Empty, lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysUserHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
        private Expression<Func<SysUser, bool>> Apply(GetSysUserQuery request)
        {
            Expression<Func<SysUser, bool>> predicate = PredicateBuilder.True<SysUser>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.UserName!.ToLower().Contains(request.Filter.ToLower()) 
                    || x.Email.ToLower().Contains(request.Filter.ToLower())
                    || x.Address.ToLower().Contains(request.Filter.ToLower())
                    || x.FullName.ToLower().Contains(request.Filter.ToLower()));
            }
            if (request.IsActive.HasValue)
            {
                predicate = predicate.And(x => x.IsActive == request.IsActive);
            }
            if (request.SexId.HasValue)
            {
                predicate = predicate.And(x => x.SexId == request.SexId);
            }
            if (request.IsLock.HasValue)
            {
                predicate = predicate.And(x => x.IsLock == request.IsLock);
            }
            if (request.IsAdmin.HasValue)
            {
                predicate = predicate.And(x => x.IsAdmin == request.IsAdmin);
            }
            return predicate;
        }
    }
}
