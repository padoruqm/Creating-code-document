using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFunctions.Commands
{
    public class UpdateSysFunctionCommand : AddSysFunctionCommand, IRequest<ApiResponse>
    { }
    public class UpdateSysFunctionValidator : AbstractValidator<UpdateSysFunctionCommand>
    {
        private readonly ISysFunctionRepository _repository;
        public UpdateSysFunctionValidator(ISysFunctionRepository repository)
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
    public class UpdateSysFunctionHandler : IRequestHandler<UpdateSysFunctionCommand, ApiResponse>
    {
        private readonly ISysFunctionRepository _repository;
        private readonly ISysPermissionFunctionRepository _roleRepository;
        private readonly ISysFunctionOperationRepository _operationRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public UpdateSysFunctionHandler(ISysFunctionRepository repository, ISysPermissionFunctionRepository roleRepository, ISysFunctionOperationRepository operationRepository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _roleRepository = roleRepository ?? throw new ArgumentNullException(nameof(roleRepository));
            _operationRepository = operationRepository ?? throw new ArgumentNullException(nameof(operationRepository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(UpdateSysFunctionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysFunction entity = _mapper.Map<SysFunction>(request); 
                entity.UpdateBy = request.CurrentUserId!.Value; 
                entity.UpdateAt = DateTime.UtcNow;

                List<SysPermissionFunction> roles = new();
                if (entity.SysPermissionFunctions != null && entity.SysPermissionFunctions.Any())
                {
                    _roleRepository.DeleteByQuery(x => x.FunctionId == entity.Id);
                    roles = entity.SysPermissionFunctions.Select(x =>
                    {
                        x.Id = Guid.NewGuid(); 
                        x.CreatedBy = request.CurrentUserId!.Value; 
                        x.CreatedAt = DateTime.UtcNow;
                        x.FunctionId = entity.Id;
                        x.Function = null;
                        return x;
                    }).ToList();
                    entity.SysPermissionFunctions = null;
                }
                _roleRepository.AddRange(roles);

                List<SysFunctionOperation> operations = new();
                if (entity.SysFunctionOperations != null && entity.SysFunctionOperations.Any())
                {
                    _operationRepository.DeleteByQuery(x => x.FunctionId == entity.Id);
                    operations = entity.SysFunctionOperations.Select(x =>
                    {
                        x.Id = Guid.NewGuid(); 
                        x.CreatedBy = request.CurrentUserId!.Value; 
                        x.CreatedAt = DateTime.UtcNow;
                        x.FunctionId = entity.Id;
                        x.Function = null;
                        return x;
                    }).ToList();
                    entity.SysFunctionOperations = null;
                }
                _operationRepository.AddRange(operations);

                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysFunctionDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateSysFunctionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
