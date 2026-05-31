using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUserRoles.Commands
{
    public class SaveSysUserRoleByUserCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? UserId { get; set; }
        public List<Guid>? RoleIds { get; set; }
    }
    public class SaveSysUserRoleByUserValidator : AbstractValidator<SaveSysUserRoleByUserCommand>
    {
        private readonly ISysUserRoleRepository _repository;
        public SaveSysUserRoleByUserValidator(ISysUserRoleRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.UserId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("UserId", "Bạn chưa nhập liệu."));
                }

                //if (!p.RoleId.HasValue)
                //{
                //    context.AddFailure(new ValidationFailure("RoleId", "Bạn chưa nhập liệu."));
                //}
            });
        }
    }
    public class SaveSysUserRoleByUserHandler : IRequestHandler<SaveSysUserRoleByUserCommand, ApiResponse>
    {
        private readonly ISysUserRoleRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public SaveSysUserRoleByUserHandler(ISysUserRoleRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(SaveSysUserRoleByUserCommand request, CancellationToken cancellationToken)
        {
            try
            {
                _repository.DeleteByQuery(q => q.UserId == request.UserId);
                if (request.RoleIds != null && request.RoleIds.Any())
                {
                    foreach (var item in request.RoleIds)
                    {
                        _repository.Add(new SysUserRole
                        {
                            Id = Guid.NewGuid(),
                            CreatedAt = DateTime.UtcNow,
                            CreatedBy = request.CurrentUserId!.Value,
                            UserId = request.UserId!.Value,
                            RoleId = item
                        });
                    }
                }
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveSysUserRoleByUserHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
