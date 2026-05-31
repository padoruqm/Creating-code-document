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
    public class UpdateSysPermissionFunctionCommand : AddSysPermissionFunctionCommand, IRequest<ApiResponse>
    { }
    public class UpdateSysPermissionFunctionValidator : AbstractValidator<UpdateSysPermissionFunctionCommand>
    {
        private readonly ISysPermissionFunctionRepository _repository;
        public UpdateSysPermissionFunctionValidator(ISysPermissionFunctionRepository repository)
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
    public class UpdateSysPermissionFunctionHandler : IRequestHandler<UpdateSysPermissionFunctionCommand, ApiResponse>
    {
        private readonly ISysPermissionFunctionRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public UpdateSysPermissionFunctionHandler(ISysPermissionFunctionRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(UpdateSysPermissionFunctionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysPermissionFunction exist = await _repository.GetByIdAsync(request.Id);
                if (exist == null)
                {
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                }

                SysPermissionFunction entity = _mapper.Map<SysPermissionFunction>(request);
                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysPermissionFunctionDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateSysPermissionFunctionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
