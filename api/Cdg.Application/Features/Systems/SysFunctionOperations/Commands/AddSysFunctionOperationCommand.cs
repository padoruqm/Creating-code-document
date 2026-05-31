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
    public class AddSysFunctionOperationCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? FunctionId { get; set; }
        public Guid? OperationId { get; set; }
    }
    public class AddSysFunctionOperationValidator : AbstractValidator<AddSysFunctionOperationCommand>
    {
        private readonly ISysFunctionOperationRepository _repository;
        public AddSysFunctionOperationValidator(ISysFunctionOperationRepository repository)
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
    public class AddSysFunctionOperationHandler : IRequestHandler<AddSysFunctionOperationCommand, ApiResponse>
    {
        private readonly ISysFunctionOperationRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public AddSysFunctionOperationHandler(ISysFunctionOperationRepository repository, 
            IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(AddSysFunctionOperationCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysFunctionOperation entity = _mapper.Map<SysFunctionOperation>(request);
                entity.Id = Guid.NewGuid(); 
                entity.CreatedBy = request.CurrentUserId!.Value; 
                entity.CreatedAt = DateTime.UtcNow;

                _repository.Add(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysFunctionOperationDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("AddSysFunctionOperationHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
