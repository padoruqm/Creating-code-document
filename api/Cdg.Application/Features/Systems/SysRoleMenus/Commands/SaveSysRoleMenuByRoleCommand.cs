using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysRoleMenus.Commands
{
    public class SaveSysRoleMenuByRoleCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? RoleId { get; set; }
        public List<Guid>? MenuIds { get; set; }
    }
    public class SaveSysRoleMenuByRoleValidator : AbstractValidator<SaveSysRoleMenuByRoleCommand>
    {
        private readonly ISysRoleMenuRepository _repository;
        public SaveSysRoleMenuByRoleValidator(ISysRoleMenuRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.RoleId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("RoleId", "Bạn chưa nhập liệu."));
                }

                //if (!p.MenuId.HasValue)
                //{
                //    context.AddFailure(new ValidationFailure("MenuId", "Bạn chưa nhập liệu."));
                //}
            });
        }
    }
    public class SaveSysRoleMenuByRoleHandler : IRequestHandler<SaveSysRoleMenuByRoleCommand, ApiResponse>
    {
        private readonly ISysRoleMenuRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public SaveSysRoleMenuByRoleHandler(ISysRoleMenuRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(SaveSysRoleMenuByRoleCommand request, CancellationToken cancellationToken)
        {
            try
            {
                _repository.DeleteByQuery(q => q.RoleId == request.RoleId);
                if (request.MenuIds != null && request.MenuIds.Any())
                {
                    foreach (var item in request.MenuIds)
                    {
                        _repository.Add(new SysRoleMenu
                        {
                            Id = Guid.NewGuid(),
                            CreatedAt = DateTime.UtcNow,
                            CreatedBy = request.CurrentUserId!.Value,
                            RoleId = request.RoleId!.Value,
                            MenuId = item,
                            Get = true
                        });
                    }
                }
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveSysRoleMenuByRoleHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
