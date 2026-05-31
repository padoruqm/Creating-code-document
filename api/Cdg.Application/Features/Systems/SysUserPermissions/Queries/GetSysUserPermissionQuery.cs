using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUserPermissions.Queries
{
    public class GetSysUserPermissionQuery : BaseQuery, IRequest<ApiResponse>
    {
        public Guid? UserId { get; set; }
        public Guid? PermissionId { get; set; }
    }
    public class GetSysUserPermissionHandler : IRequestHandler<GetSysUserPermissionQuery, ApiResponse>
    {
        private readonly ISysUserPermissionRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysUserPermissionHandler(ISysUserPermissionRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysUserPermissionQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0)
                {
                    request.Take = 10;
                }

                IReadOnlyList<SysUserPermission> list = await _repository.GetAsync(Specification.Predicate(request), 
                    Specification.Order(), (request.IsCombo.HasValue && request.IsCombo.Value) ? null : Specification.Include(), request.Skip, request.Take);
                int count = await _repository.GetCountAsync(Specification.Predicate(request), null);
                List<SysUserPermissionDto> lst = new();
                if (list != null && list.Any())
                {
                    lst = _mapper.Map<List<SysUserPermissionDto>>(list);
                }

                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysUserPermissionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
