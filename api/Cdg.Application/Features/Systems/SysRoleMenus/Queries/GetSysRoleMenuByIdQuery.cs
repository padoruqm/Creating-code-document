using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cdg.Application.Features.Systems.SysRoleMenus.Queries
{
    public class GetSysRoleMenuByIdQuery : BaseQuery, IRequest<ApiResponse>
    { }
    public class GetSysRoleMenuByIdHandler : IRequestHandler<GetSysRoleMenuByIdQuery, ApiResponse>
    {
        private readonly ISysRoleMenuRepository _repository;
        //private readonly ISysItemFileRepository _fileRepository;
        private readonly ISysUserRepository _userRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysRoleMenuByIdHandler(ISysRoleMenuRepository repository, /*ISysItemFileRepository fileRepository,*/ ISysUserRepository userRepository, 
            IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            //_fileRepository = fileRepository ?? throw new ArgumentNullException(nameof(fileRepository));
            _userRepository = userRepository ?? throw new ArgumentNullException(nameof(userRepository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysRoleMenuByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                SysRoleMenu entity = await _repository.GetByQuery(x => x.Id == request.Id, s => s.Include(x => x.Role).Include(x => x.Menu)!);
                //List<SysItemFile> files = _fileRepository.GetListByQuery(x => x.ItemId == entity.Id, s => s.Include(x => x.File)!).Result;
                SysRoleMenuDto dto = _mapper.Map<SysRoleMenuDto>(entity);
                return new ApiResponse(false, 200, "Thao tác thành công!", dto, 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysRoleMenuByIdHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
