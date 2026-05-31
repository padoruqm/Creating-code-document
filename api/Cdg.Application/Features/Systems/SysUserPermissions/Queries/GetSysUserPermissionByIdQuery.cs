using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUserPermissions.Queries
{
    public class GetSysUserPermissionByIdQuery : BaseQuery, IRequest<ApiResponse>
    { }

    public class GetSysUserPermissionByIdHandler : IRequestHandler<GetSysUserPermissionByIdQuery, ApiResponse>
    {
        private readonly ISysUserPermissionRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysUserPermissionByIdHandler(ISysUserPermissionRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysUserPermissionByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                SysUserPermission entity = await _repository.GetByQuery(x => x.Id == request.Id, null);
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysUserPermissionDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysUserPermissionByIdHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
