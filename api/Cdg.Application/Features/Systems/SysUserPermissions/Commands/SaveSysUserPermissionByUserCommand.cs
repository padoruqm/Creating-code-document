using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUserPermissions.Commands
{
    public class SaveSysUserPermissionByUserCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? UserId { get; set; }
        public List<Guid>? PermissionIds { get; set; }
    }
    public class SaveSysUserPermissionByUserValidator : AbstractValidator<SaveSysUserPermissionByUserCommand>
    {
        private readonly ISysUserPermissionRepository _repository;
        public SaveSysUserPermissionByUserValidator(ISysUserPermissionRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.UserId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("UserId", "Bạn chưa nhập liệu."));
                }

                //if (!p.PermissionId.HasValue)
                //{
                //    context.AddFailure(new ValidationFailure("PermissionId", "Bạn chưa nhập liệu."));
                //}
            });
        }
    }
    public class SaveSysUserPermissionByUserHandler : IRequestHandler<SaveSysUserPermissionByUserCommand, ApiResponse>
    {
        private readonly ISysUserPermissionRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public SaveSysUserPermissionByUserHandler(ISysUserPermissionRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(SaveSysUserPermissionByUserCommand request, CancellationToken cancellationToken)
        {
            try
            {
                _repository.DeleteByQuery(q => q.UserId == request.UserId);
                if (request.PermissionIds != null && request.PermissionIds.Any())
                {
                    foreach (var item in request.PermissionIds)
                    {
                        _repository.Add(new SysUserPermission
                        {
                            Id = Guid.NewGuid(),
                            CreatedAt = DateTime.UtcNow,
                            CreatedBy = request.CurrentUserId!.Value,
                            UserId = request.UserId!.Value,
                            PermissionId = item
                        });
                    }
                }
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveSysUserPermissionByUserHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
