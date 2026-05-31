using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFunctions.Queries
{
    public class GetSysFunctionQuery : BaseQuery, IRequest<ApiResponse>
    {
        public string? Code { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
        public Guid? PermissionId { get; set; }
    }
    public class GetSysFunctionHandler : IRequestHandler<GetSysFunctionQuery, ApiResponse>
    {
        private readonly ISysFunctionRepository _repository;
        private readonly ISysPermissionFunctionRepository _permissionFunctionRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysFunctionHandler(ISysFunctionRepository repository, IMapper mapper, IUnitOfWork unitOfWork, ISysPermissionFunctionRepository permissionFunctionRepository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
            _permissionFunctionRepository = permissionFunctionRepository ?? throw new ArgumentNullException(nameof(permissionFunctionRepository));
        }

        public async Task<ApiResponse> Handle(GetSysFunctionQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0)
                {
                    request.Take = 10;
                }

                IReadOnlyList<SysFunction> list = await _repository.GetAsync(Specification.Predicate(request), Specification.Order(), (request.IsCombo.HasValue && request.IsCombo.Value) ? null : Specification.Include(), request.Skip, request.Take);
                int count = await _repository.GetCountAsync(Specification.Predicate(request), null);
                List<SysFunctionDto> lst = new();
                if (list != null && list.Any())
                {
                    lst = _mapper.Map<List<SysFunctionDto>>(list);
                }

                if (request.PermissionId.HasValue)
                {
                    var assigned = await _permissionFunctionRepository.GetListByQuery(x => x.PermissionId == request.PermissionId) ?? [];
                    var assignedIds = assigned.Select(x => x.FunctionId).ToHashSet();
                    lst = lst.Select(x => { if (assignedIds.Contains(x.Id)) x.IsChecked = true; return x; })
                             .OrderByDescending(x => x.IsChecked).ToList();
                }

                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysFunctionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
