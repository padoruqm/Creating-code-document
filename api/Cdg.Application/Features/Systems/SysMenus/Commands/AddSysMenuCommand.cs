using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysMenus.Commands
{
    public class AddSysMenuCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? Code { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public bool? IsActive { get; set; }
        public string? Route { get; set; }
        public string? Icon { get; set; }
        public string? Api { get; set; }
        public decimal? Module { get; set; }
        public decimal? Order { get; set; }
        public bool IsParent { get; set; }
        public bool IsShow { get; set; }
        public bool IsCheck { get; set; }
        public bool IsPermit { get; set; }
        public bool IsExternal { get; set; }
        public Guid? ParentId { get; set; }
        public string? Target { get; set; }
    }
    public class AddSysMenuValidator : AbstractValidator<AddSysMenuCommand>
    {
        private readonly ISysMenuRepository _repository;
        public AddSysMenuValidator(ISysMenuRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));

            _ = RuleFor(p => p).CustomAsync(async (p, context, cancellation) =>
            {
                if (await _repository.ExistsAsync(x => x.Route == p.Route && p.Route != null
                    && x.ParentId == p.ParentId))
                {
                    context.AddFailure(new ValidationFailure("Route", "Dữ liệu tồn tại."));
                }

                if (string.IsNullOrEmpty(p.Name))
                {
                    context.AddFailure(new ValidationFailure("Name", "Bạn chưa nhập liệu."));
                }
            });
        }
    }
    public class AddSysMenuHandler : IRequestHandler<AddSysMenuCommand, ApiResponse>
    {
        private readonly ISysMenuRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public AddSysMenuHandler(ISysMenuRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(AddSysMenuCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysMenu entity = _mapper.Map<SysMenu>(request); 
                entity.Id = Guid.NewGuid(); 
                entity.CreatedBy = request.CurrentUserId!.Value; 
                entity.CreatedAt = DateTime.UtcNow;

                _repository.Add(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysMenuDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("AddSysMenuHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
