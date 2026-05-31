using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUserPermissions.Commands
{
    public class SaveSysUserPermissionByPermissionCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? PermissionId { get; set; }
        public List<Guid>? UserIds { get; set; }
    }
    public class SaveSysUserPermissionByPermissionValidator : AbstractValidator<SaveSysUserPermissionByPermissionCommand>
    {
        private readonly ISysUserPermissionRepository _repository;
        public SaveSysUserPermissionByPermissionValidator(ISysUserPermissionRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.PermissionId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("PermissionId", "Bạn chưa nhập liệu."));
                }

                //if (!p.UserId.HasValue)
                //{
                //    context.AddFailure(new ValidationFailure("UserId", "Bạn chưa nhập liệu."));
                //}
            });
        }
    }
    public class SaveSysUserPermissionByPermissionHandler : IRequestHandler<SaveSysUserPermissionByPermissionCommand, ApiResponse>
    {
        private readonly ISysUserPermissionRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public SaveSysUserPermissionByPermissionHandler(ISysUserPermissionRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(SaveSysUserPermissionByPermissionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                _repository.DeleteByQuery(q => q.PermissionId == request.PermissionId);
                if (request.UserIds != null && request.UserIds.Any())
                {
                    foreach (var item in request.UserIds)
                    {
                        _repository.Add(new SysUserPermission
                        {
                            Id = Guid.NewGuid(),
                            CreatedAt = DateTime.UtcNow,
                            CreatedBy = request.CurrentUserId!.Value,
                            PermissionId = request.PermissionId!.Value,
                            UserId = item
                        });
                    }
                }
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveSysUserPermissionByPermissionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
