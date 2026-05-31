using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using System.Threading.Tasks;

namespace Cdg.Application.Features.Systems.SysPermissions.Queries
{
    public class GetSysPermissionQuery : BaseQuery, IRequest<ApiResponse>
    {
        public string? Code { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
        public Guid? FunctionId { get; set; }
    }
    public class GetSysPermissionHandler : IRequestHandler<GetSysPermissionQuery, ApiResponse>
    {
        private readonly ISysPermissionRepository _repository;
        private readonly ISysPermissionFunctionRepository _permissionFunctionRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysPermissionHandler(ISysPermissionRepository repository, IMapper mapper, IUnitOfWork unitOfWork, ISysPermissionFunctionRepository permissionFunctionRepository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
            _permissionFunctionRepository = permissionFunctionRepository ?? throw new ArgumentNullException(nameof(permissionFunctionRepository));
        }

        public async Task<ApiResponse> Handle(GetSysPermissionQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0)
                {
                    request.Take = 10;
                }

                IReadOnlyList<SysPermission> list = await _repository.GetAsync(Specification.Predicate(request), Specification.Order(), (request.IsCombo.HasValue && request.IsCombo.Value) ? null : Specification.Include(), request.Skip, request.Take);
                int count = await _repository.GetCountAsync(Specification.Predicate(request), null);
                List<SysPermissionDto> lst = new();
                if (list != null && list.Any())
                {
                    lst = _mapper.Map<List<SysPermissionDto>>(list);
                }

                if (request.FunctionId.HasValue)
                {
                    var assigned = await _permissionFunctionRepository.GetListByQuery(x => x.FunctionId == request.FunctionId) ?? [];
                    var assignedIds = assigned.Select(x => x.PermissionId).ToHashSet();
                    lst = lst.Select(x => { if (assignedIds.Contains(x.Id)) x.IsChecked = true; return x; })
                             .OrderByDescending(x => x.IsChecked).ToList();
                }

                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysPermissionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
        private Expression<Func<SysPermission, bool>> Apply(GetSysPermissionQuery request)
        {
            Expression<Func<SysPermission, bool>> predicate = PredicateBuilder.True<SysPermission>();

            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.Code.ToLower().Contains(request.Filter.ToLower()) || x.Name.ToLower().Contains(request.Filter.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.Code))
            {
                predicate = predicate.And(x => x.Code.Contains(request.Code.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.Name))
            {
                predicate = predicate.And(x => x.Name.Contains(request.Name.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.Description))
            {
                predicate = predicate.And(x => x.Description.Contains(request.Description.ToLower()));
            }

            return predicate;

        }
    }

}
