using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysRoleMenus.Commands
{
    public class UpdateSysRoleMenuCommand : AddSysRoleMenuCommand, IRequest<ApiResponse>
    { }
    public class UpdateSysRoleMenuValidator : AbstractValidator<UpdateSysRoleMenuCommand>
    {
        private readonly ISysRoleMenuRepository _repository;
        public UpdateSysRoleMenuValidator(ISysRoleMenuRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.MenuId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("MenuId", "Bạn chưa nhập liệu."));
                }

                if (!p.RoleId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("RoleId", "Bạn chưa nhập liệu."));
                }
            });
        }
    }
    public class UpdateSysRoleMenuHandler : IRequestHandler<UpdateSysRoleMenuCommand, ApiResponse>
    {
        private readonly ISysRoleMenuRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public UpdateSysRoleMenuHandler(ISysRoleMenuRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(UpdateSysRoleMenuCommand request, CancellationToken cancellationToken)
        {
            try
            {
                //if (!_repository.ExistsAsync(x => x.Id == request.Id).Result)
                //{
                //    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                //}

                SysRoleMenu entity = _mapper.Map<SysRoleMenu>(request);
                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysRoleMenuDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateSysRoleMenuHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
