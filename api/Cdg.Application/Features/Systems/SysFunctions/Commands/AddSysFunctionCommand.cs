using AutoMapper;
using Cdg.Application.Features.Systems.SysFunctionOperations.Commands;
using Cdg.Application.Features.Systems.SysPermissionFunctions.Commands;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFunctions.Commands
{
    public class AddSysFunctionCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? Code { get; set; }
        public string? Name { get; set; }
        public string? Description { get; set; }
        public bool IsActive { get; set; }
        public List<AddSysFunctionOperationCommand>? SysFunctionOperations { get; set; }
        public List<AddSysPermissionFunctionCommand>? SysPermissionFunctions { get; set; }
    }
    public class AddSysFunctionValidator : AbstractValidator<AddSysFunctionCommand>
    {
        private readonly ISysFunctionRepository _repository;
        public AddSysFunctionValidator(ISysFunctionRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).CustomAsync(async (p, context, cancellation) =>
            {
                if (await _repository.ExistsAsync(x => x.Id != p.Id && x.Code == p.Code))
                {
                    context.AddFailure(new ValidationFailure("Code", "Dữ liệu tồn tại."));
                }

                if (string.IsNullOrEmpty(p.Code))
                {
                    context.AddFailure(new ValidationFailure("Code", "Bạn chưa nhập liệu."));
                }

                if (string.IsNullOrEmpty(p.Name))
                {
                    context.AddFailure(new ValidationFailure("Name", "Bạn chưa nhập liệu."));
                }
            });
        }
    }
    public class AddSysFunctionHandler : IRequestHandler<AddSysFunctionCommand, ApiResponse>
    {
        private readonly ISysFunctionRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public AddSysFunctionHandler(ISysFunctionRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(AddSysFunctionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysFunction entity = _mapper.Map<SysFunction>(request); 
                entity.Id = Guid.NewGuid(); 
                entity.CreatedBy = request.CurrentUserId!.Value; 
                entity.CreatedAt = DateTime.UtcNow;

                if (entity.SysPermissionFunctions != null && entity.SysPermissionFunctions.Any())
                {
                    entity.SysPermissionFunctions = entity.SysPermissionFunctions.Select(x =>
                    {
                        x.Id = Guid.NewGuid(); 
                        x.CreatedBy = request.CurrentUserId!.Value; 
                        x.CreatedAt = DateTime.UtcNow;

                        x.FunctionId = entity.Id;
                        x.Permission = null;
                        return x;
                    }).ToList();
                }

                if (entity.SysFunctionOperations != null && entity.SysFunctionOperations.Any())
                {
                    entity.SysFunctionOperations = entity.SysFunctionOperations.Select(x =>
                    {
                        x.Id = Guid.NewGuid(); 
                        x.CreatedBy = request.CurrentUserId!.Value; 
                        x.CreatedAt = DateTime.UtcNow;

                        x.FunctionId = entity.Id;
                        x.Operation = null;
                        return x;
                    }).ToList();
                }
                _repository.Add(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysFunctionDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("AddSysFunctionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
