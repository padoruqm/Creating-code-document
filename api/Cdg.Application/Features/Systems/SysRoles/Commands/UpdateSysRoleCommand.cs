using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysRoles.Commands
{
    public class UpdateSysRoleCommand : AddSysRoleCommand, IRequest<ApiResponse>
    { }
    public class UpdateRoleValidator : AbstractValidator<UpdateSysRoleCommand>
    {
        private readonly ISysRoleRepository _repository;
        public UpdateRoleValidator(ISysRoleRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).CustomAsync(async (p, context, cancellation) =>
            {
                if (await _repository.ExistsAsync(x => x.Id != p.Id && x.Code == p.Code))
                {
                    context.AddFailure(new ValidationFailure("Code", "Dữ liệu tồn tại."));
                }

                if (string.IsNullOrEmpty(p.Code))
                {
                    context.AddFailure(new ValidationFailure("Code", "Bạn chưa nhập liệu."));
                }

                if (string.IsNullOrEmpty(p.Name))
                {
                    context.AddFailure(new ValidationFailure("Name", "Bạn chưa nhập liệu."));
                }
            });
        }
    }
    public class UpdateRoleHandler : IRequestHandler<UpdateSysRoleCommand, ApiResponse>
    {
        private readonly ISysRoleRepository _repository;
        private readonly ISysUserRoleRepository _userRepository;
        private readonly ISysRoleMenuRepository _roleMenuRepository;

        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public UpdateRoleHandler(ISysRoleRepository repository, ISysUserRoleRepository userRepository,
            ISysRoleMenuRepository roleMenuRepository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _userRepository = userRepository ?? throw new ArgumentNullException(nameof(userRepository));
            _roleMenuRepository = roleMenuRepository ?? throw new ArgumentNullException(nameof(roleMenuRepository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(UpdateSysRoleCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysRole entity = _mapper.Map<SysRole>(request); 
                entity.UpdateBy = request.CurrentUserId!.Value; 
                entity.UpdateAt = DateTime.UtcNow;

                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysRoleDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateRoleHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
