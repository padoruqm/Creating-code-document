using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFunctionOperations.Commands
{
    public class UpdateSysFunctionOperationCommand : AddSysFunctionOperationCommand, IRequest<ApiResponse>
    { 
    }
    public class UpdateSysFunctionOperationValidator : AbstractValidator<UpdateSysFunctionOperationCommand>
    {
        private readonly ISysFunctionOperationRepository _repository;
        public UpdateSysFunctionOperationValidator(ISysFunctionOperationRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.FunctionId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("FunctionId", "Bạn chưa nhập liệu."));
                }

                if (!p.OperationId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("OperationId", "Bạn chưa nhập liệu."));
                }
            });
        }
    }
    public class UpdateSysFunctionOperationHandler : IRequestHandler<UpdateSysFunctionOperationCommand, ApiResponse>
    {
        private readonly ISysFunctionOperationRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public UpdateSysFunctionOperationHandler(ISysFunctionOperationRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(UpdateSysFunctionOperationCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysFunctionOperation exist = await _repository.GetByIdAsync(request.Id);
                if (exist == null)
                {
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                }

                SysFunctionOperation entity = _mapper.Map<SysFunctionOperation>(request);
                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysFunctionOperationDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateSysFunctionOperationHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
