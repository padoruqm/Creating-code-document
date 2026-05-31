using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysRoleMenus.Commands
{
    public class SaveSysRoleMenuByMenuCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? MenuId { get; set; }
        public List<Guid>? RoleIds { get; set; }
    }
    public class SaveSysRoleMenuByMenuValidator : AbstractValidator<SaveSysRoleMenuByMenuCommand>
    {
        private readonly ISysRoleMenuRepository _repository;
        public SaveSysRoleMenuByMenuValidator(ISysRoleMenuRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.MenuId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("MenuId", "Bạn chưa nhập liệu."));
                }

                //if (!p.RoleId.HasValue)
                //{
                //    context.AddFailure(new ValidationFailure("RoleId", "Bạn chưa nhập liệu."));
                //}
            });
        }
    }
    public class SaveSysRoleMenuByMenuHandler : IRequestHandler<SaveSysRoleMenuByMenuCommand, ApiResponse>
    {
        private readonly ISysRoleMenuRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public SaveSysRoleMenuByMenuHandler(ISysRoleMenuRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(SaveSysRoleMenuByMenuCommand request, CancellationToken cancellationToken)
        {
            try
            {
                _repository.DeleteByQuery(q => q.MenuId == request.MenuId);
                if (request.RoleIds != null && request.RoleIds.Any())
                {
                    foreach (var item in request.RoleIds)
                    {
                        _repository.Add(new SysRoleMenu
                        {
                            Id = Guid.NewGuid(),
                            CreatedAt = DateTime.UtcNow,
                            CreatedBy = request.CurrentUserId!.Value,
                            MenuId = request.MenuId!.Value,
                            RoleId = item,
                            Get = true
                        });
                    }
                }
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveSysRoleMenuByMenuHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
