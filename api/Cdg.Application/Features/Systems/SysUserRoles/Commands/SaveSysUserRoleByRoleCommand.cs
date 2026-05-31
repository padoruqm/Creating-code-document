using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUserRoles.Commands
{
    public class SaveSysUserRoleByRoleCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? RoleId { get; set; }
        public List<Guid>? UserIds { get; set; }
    }
    public class SaveSysUserRoleByRoleValidator : AbstractValidator<SaveSysUserRoleByRoleCommand>
    {
        private readonly ISysUserRoleRepository _repository;
        public SaveSysUserRoleByRoleValidator(ISysUserRoleRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.RoleId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("RoleId", "Bạn chưa nhập liệu."));
                }

                //if (!p.UserId.HasValue)
                //{
                //    context.AddFailure(new ValidationFailure("UserId", "Bạn chưa nhập liệu."));
                //}
            });
        }
    }
    public class SaveSysUserRoleByRoleHandler : IRequestHandler<SaveSysUserRoleByRoleCommand, ApiResponse>
    {
        private readonly ISysUserRoleRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public SaveSysUserRoleByRoleHandler(ISysUserRoleRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(SaveSysUserRoleByRoleCommand request, CancellationToken cancellationToken)
        {
            try
            {
                _repository.DeleteByQuery(q => q.RoleId == request.RoleId);
                if (request.UserIds != null && request.UserIds.Any())
                {
                    foreach (var item in request.UserIds)
                    {
                        _repository.Add(new SysUserRole
                        {
                            Id = Guid.NewGuid(),
                            CreatedAt = DateTime.UtcNow,
                            CreatedBy = request.CurrentUserId!.Value,
                            RoleId = request.RoleId!.Value,
                            UserId = item
                        });
                    }
                }
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveSysUserRoleByRoleHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
