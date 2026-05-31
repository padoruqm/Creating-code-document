using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Cdg.Application.Features.Systems.SysUserPermissions.Commands
{
    public class UpdateSysUserPermissionCommand : AddSysUserPermissionCommand, IRequest<ApiResponse>
    { }
    public class UpdateSysUserPermissionValidator : AbstractValidator<UpdateSysUserPermissionCommand>
    {
        private readonly ISysUserPermissionRepository _repository;
        public UpdateSysUserPermissionValidator(ISysUserPermissionRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.UserId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("UserId", "Bạn chưa nhập liệu."));
                }

                if (!p.PermissionId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("PermissionId", "Bạn chưa nhập liệu."));
                }
            });
        }
    }
    public class UpdateSysUserPermissionHandler : IRequestHandler<UpdateSysUserPermissionCommand, ApiResponse>
    {
        private readonly ISysUserPermissionRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public UpdateSysUserPermissionHandler(ISysUserPermissionRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(UpdateSysUserPermissionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysUserPermission exist = await _repository.GetByIdAsync(request.Id);
                if (exist == null)
                {
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                }

                SysUserPermission entity = _mapper.Map<SysUserPermission>(request);
                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysUserPermissionDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateCaEthnicityHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
