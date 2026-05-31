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
    public class AddSysUserRoleCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? UserId { get; set; }
        public Guid? RoleId { get; set; }
    }
    public class AddUserRoleValidator : AbstractValidator<AddSysUserRoleCommand>
    {
        private readonly ISysUserRoleRepository _repository;
        public AddUserRoleValidator(ISysUserRoleRepository repository)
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
    public class AddUserRoleHandler : IRequestHandler<AddSysUserRoleCommand, ApiResponse>
    {
        private readonly ISysUserRoleRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public AddUserRoleHandler(ISysUserRoleRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(AddSysUserRoleCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysUserRole entity = _mapper.Map<SysUserRole>(request);
                entity.Id = Guid.NewGuid(); 
                entity.CreatedBy = request.CurrentUserId!.Value; 
                entity.CreatedAt = DateTime.UtcNow;

                _repository.Add(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysUserRoleDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("AddCaEthnicityHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
