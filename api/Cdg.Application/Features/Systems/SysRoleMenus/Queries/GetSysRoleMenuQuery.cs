using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysRoleMenus.Queries
{
    public class GetSysRoleMenuQuery : BaseQuery, IRequest<ApiResponse>
    {
        public Guid? RoleId { get; set; }
        public Guid? MenuId { get; set; }
        public string? Method { get; set; }
        public bool? All { get; set; }
        public bool? Get { get; set; }
        public bool? Post { get; set; }
        public bool? Put { get; set; }
        public bool? Delete { get; set; }
        public bool? Approval { get; set; }
        public bool? Reject { get; set; }
        public bool? Export { get; set; }
        public bool? Import { get; set; }
        public bool? Print { get; set; }
    }
    public class GetSysRoleMenuHandler : IRequestHandler<GetSysRoleMenuQuery, ApiResponse>
    {
        private readonly ISysRoleMenuRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysRoleMenuHandler(ISysRoleMenuRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(GetSysRoleMenuQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0)
                {
                    request.Take = 10;
                }

                IReadOnlyList<SysRoleMenu> list = await _repository.GetAsync(Specification.Predicate(request), Specification.Order(), (request.IsCombo.HasValue && request.IsCombo.Value) ? null : Specification.Include(), request.Skip, request.Take);
                int count = await _repository.GetCountAsync(Specification.Predicate(request), null);
                List<SysRoleMenuDto> lst = new();
                if (list != null && list.Any())
                {
                    lst = _mapper.Map<List<SysRoleMenuDto>>(list);
                }

                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysRoleMenuHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
