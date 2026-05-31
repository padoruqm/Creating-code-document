using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUserRoles.Commands
{
    public class UpdateSysUserRoleCommand : AddSysUserRoleCommand, IRequest<ApiResponse>
    { }
    public class UpdateSysUserRoleValidator : AbstractValidator<UpdateSysUserRoleCommand>
    {
        private readonly ISysUserRoleRepository _repository;
        public UpdateSysUserRoleValidator(ISysUserRoleRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.UserId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("UserId", "Bạn chưa nhập liệu."));
                }

                if (!p.RoleId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("RoleId", "Bạn chưa nhập liệu."));
                }
            });
        }
    }
    public class UpdateSysUserRoleHandler : IRequestHandler<UpdateSysUserRoleCommand, ApiResponse>
    {
        private readonly ISysUserRoleRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public UpdateSysUserRoleHandler(ISysUserRoleRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(UpdateSysUserRoleCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysUserRole exist = await _repository.GetByIdAsync(request.Id);
                if (exist == null)
                {
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                }

                SysUserRole entity = _mapper.Map<SysUserRole>(request);
                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysUserRoleDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateCaEthnicityHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
