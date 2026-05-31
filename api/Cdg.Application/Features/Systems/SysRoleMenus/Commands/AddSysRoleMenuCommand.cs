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
    public class AddSysRoleMenuCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? RoleId { get; set; }
        public Guid? MenuId { get; set; }
        public string? Method { get; set; }
        public bool? All { get; set; }
        public bool? Get { get; set; }
        public bool? Post { get; set; }
        public bool? Put { get; set; }
        public bool? Delete { get; set; }
        public bool? Approval { get; set; }
        public bool? Reject { get; set; }
        public bool? Export { get; set; }
        public bool? Import { get; set; }
        public bool? Print { get; set; }

        public List<SysRoleMenuDto>? InverseParent { get; set; }
    }
    public class AddSysRoleMenuValidator : AbstractValidator<AddSysRoleMenuCommand>
    {
        private readonly ISysRoleMenuRepository _repository;
        private readonly ISysUserRepository _userRepository;
        public AddSysRoleMenuValidator(ISysRoleMenuRepository repository, ISysUserRepository userRepository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _userRepository = userRepository ?? throw new ArgumentNullException(nameof(userRepository));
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
    public class AddSysRoleMenuHandler : IRequestHandler<AddSysRoleMenuCommand, ApiResponse>
    {
        private readonly ISysRoleMenuRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public AddSysRoleMenuHandler(ISysRoleMenuRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(AddSysRoleMenuCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysRoleMenu entity = _mapper.Map<SysRoleMenu>(request);
                entity.Id = Guid.NewGuid(); 
                entity.CreatedBy = request.CurrentUserId!.Value; 
                entity.CreatedAt = DateTime.UtcNow;

                _repository.Add(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysRoleMenuDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("AddSysRoleMenuHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
