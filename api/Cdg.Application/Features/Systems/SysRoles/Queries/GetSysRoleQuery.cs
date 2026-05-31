using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysRoles.Queries
{
    public class GetSysRoleQuery : BaseQuery, IRequest<ApiResponse>
    {
        public string? Code { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
    }
    public class GetSysRoleHandler : IRequestHandler<GetSysRoleQuery, ApiResponse>
    {
        private readonly ISysRoleRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysRoleHandler(ISysRoleRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysRoleQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0)
                {
                    request.Take = 10;
                }

                IReadOnlyList<SysRole> list = await _repository.GetAsync(Specification.Predicate(request), 
                    Specification.Order(), (request.IsCombo.HasValue && request.IsCombo.Value) ? null : Specification.Include(), request.Skip, request.Take);
                int count = await _repository.GetCountAsync(Specification.Predicate(request), null);
                List<SysRoleDto> lst = new();
                if (list != null && list.Any())
                {
                    lst = _mapper.Map<List<SysRoleDto>>(list);
                }

                //if (request.RoleId.HasValue)
                //{
                //    var listByFunction = await _FunctionRepository.GetListByQuery(x => x.RoleId == request.RoleId, null);
                //    List<Guid> oprationIds = listByFunction.Select(x => x.FunctionId).ToList();
                //    lst = lst.Select(x =>
                //    {
                //        if (oprationIds.Contains(x.Id)) x.IsChecked = true;
                //        return x;
                //    }).OrderByDescending(x => x.IsChecked).ToList();
                //}
                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysRoleHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
