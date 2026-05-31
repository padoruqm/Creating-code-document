using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysPermissionFunctions.Commands
{
    public class AddSysPermissionFunctionCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? PermissionId { get; set; }
        public Guid? FunctionId { get; set; }
    }
    public class AddFunctionPermissionValidator : AbstractValidator<AddSysPermissionFunctionCommand>
    {
        private readonly ISysPermissionFunctionRepository _repository;
        public AddFunctionPermissionValidator(ISysPermissionFunctionRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.FunctionId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("FunctionId", "Bạn chưa nhập liệu."));
                }

                if (!p.PermissionId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("PermissionId", "Bạn chưa nhập liệu."));
                }
            });
        }
    }
    public class AddFunctionPermissionHandler : IRequestHandler<AddSysPermissionFunctionCommand, ApiResponse>
    {
        private readonly ISysPermissionFunctionRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public AddFunctionPermissionHandler(ISysPermissionFunctionRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(AddSysPermissionFunctionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysPermissionFunction entity = _mapper.Map<SysPermissionFunction>(request); 
                entity.Id = Guid.NewGuid(); 
                entity.CreatedBy = request.CurrentUserId!.Value; 
                entity.CreatedAt = DateTime.UtcNow;

                _repository.Add(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysPermissionFunctionDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("AddFunctionPermissionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
