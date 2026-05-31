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
    public class UpdateSysMenuCommand : AddSysMenuCommand, IRequest<ApiResponse>
    { }
    public class UpdateSysMenuValidator : AbstractValidator<UpdateSysMenuCommand>
    {
        private readonly ISysMenuRepository _repository;
        public UpdateSysMenuValidator(ISysMenuRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));

            _ = RuleFor(p => p).CustomAsync(async (p, context, cancellation) =>
            {
                if (await _repository.ExistsAsync(x => x.Id != p.Id && x.Route == p.Route && p.Route != null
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
    public class UpdateSysMenuHandler : IRequestHandler<UpdateSysMenuCommand, ApiResponse>
    {
        private readonly ISysMenuRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public UpdateSysMenuHandler(ISysMenuRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(UpdateSysMenuCommand request, CancellationToken cancellationToken)
        {
            try
            {
                //if (!_repository.ExistsAsync(x => x.Id == request.Id).Result)
                //{
                //    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                //}
                SysMenu entity = _mapper.Map<SysMenu>(request); 
                entity.UpdateBy = request.CurrentUserId!.Value; 
                entity.UpdateAt = DateTime.UtcNow;

                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysMenuDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateSysMenuHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
