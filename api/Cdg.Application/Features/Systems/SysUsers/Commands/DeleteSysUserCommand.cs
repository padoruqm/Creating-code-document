using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Cdg.Application.Features.Systems.SysUsers.Commands
{
    public class DeleteSysUserCommand : BaseCommand, IRequest<ApiResponse>
    {
    }

    public class DeleteSysUserHandler : IRequestHandler<DeleteSysUserCommand, ApiResponse>
    {
        private readonly ISysUserRepository _repository;
        private readonly IUnitOfWork _unitOfWork;
        private readonly IMapper _mapper;

        public DeleteSysUserHandler(ISysUserRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteSysUserCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysUser user = await _repository.GetByIdAsync(request.Id);
                if (user == null)
                {
                    return new ApiResponse(true, 101, "Không tồn tại dữ liệu.");
                }
                
                _repository.Delete(user);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công.");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("DeleteSysUserHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }
}
