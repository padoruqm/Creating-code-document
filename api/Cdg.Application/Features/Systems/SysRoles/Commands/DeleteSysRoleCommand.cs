using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysRoles.Commands
{
    public class DeleteSysRoleCommand : BaseCommand, IRequest<ApiResponse>
    { }
    public class DeleteRoleValidator : AbstractValidator<DeleteSysRoleCommand>
    {
        public DeleteRoleValidator()
        {
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                //if (string.IsNullOrEmpty(p.Code))
                //    context.AddFailure(new ValidationFailure("Code", "Bạn chưa nhập liệu."));
                //if (string.IsNullOrEmpty(p.Name))
                //    context.AddFailure(new ValidationFailure("Name", "Bạn chưa nhập liệu."));
            });
        }
    }
    public class DeleteRoleHandler : IRequestHandler<DeleteSysRoleCommand, ApiResponse>
    {
        private readonly ISysRoleRepository _repository;
        private readonly ISysUserRoleRepository _userRoleRepository;
        private readonly ISysRoleMenuRepository _roleMenuRepository;
        private readonly IUnitOfWork _unitOfWork;
        public DeleteRoleHandler(ISysRoleRepository repository, ISysUserRoleRepository userRoleRepository,
            ISysRoleMenuRepository roleMenuRepository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _userRoleRepository = userRoleRepository ?? throw new ArgumentNullException(nameof(userRoleRepository));
            _roleMenuRepository = roleMenuRepository ?? throw new ArgumentNullException(nameof(roleMenuRepository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteSysRoleCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysRole entity = await _repository.GetByIdAsync(request.Id);
                if (entity == null)
                {
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                }

                _userRoleRepository.DeleteByQuery(x => x.RoleId == entity.Id);
                _roleMenuRepository.DeleteByQuery(x => x.RoleId == entity.Id);
                _repository.Delete(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("DeleteRoleHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }

}
