using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysPermissionFunctions.Queries
{
    public class GetSysPermissionFunctionQuery : BaseQuery, IRequest<ApiResponse>
    {
        public Guid? FunctionId { get; set; }
        public Guid? PermissionId { get; set; }
    }
    public class GetFunctionPermissionHandler : IRequestHandler<GetSysPermissionFunctionQuery, ApiResponse>
    {
        private readonly ISysPermissionFunctionRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetFunctionPermissionHandler(ISysPermissionFunctionRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysPermissionFunctionQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0)
                {
                    request.Take = 10;
                }

                IReadOnlyList<SysPermissionFunction> list = await _repository.GetAsync(Specification.Predicate(request), 
                    Specification.Order(), (request.IsCombo.HasValue && request.IsCombo.Value) ? null : Specification.Include(), request.Skip, request.Take);
                int count = await _repository.GetCountAsync(Specification.Predicate(request), null);
                List<SysPermissionFunctionDto> lst = new();
                if (list != null && list.Any())
                {
                    lst = _mapper.Map<List<SysPermissionFunctionDto>>(list);
                }

                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysPermissionFunctionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
