using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFunctionOperations.Commands
{
    public class SaveSysFunctionOperationByOperationCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? OperationId { get; set; }
        public List<Guid>? FunctionIds { get; set; }
    }
    public class SaveSysFunctionOperationByOperationValidator : AbstractValidator<SaveSysFunctionOperationByOperationCommand>
    {
        private readonly ISysFunctionOperationRepository _repository;
        public SaveSysFunctionOperationByOperationValidator(ISysFunctionOperationRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.OperationId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("OperationId", "Bạn chưa nhập liệu."));
                }

                //if (!p.FunctionId.HasValue)
                //{
                //    context.AddFailure(new ValidationFailure("FunctionId", "Bạn chưa nhập liệu."));
                //}
            });
        }
    }
    public class SaveSysFunctionOperationByOperationHandler : IRequestHandler<SaveSysFunctionOperationByOperationCommand, ApiResponse>
    {
        private readonly ISysFunctionOperationRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public SaveSysFunctionOperationByOperationHandler(ISysFunctionOperationRepository repository, 
            IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(SaveSysFunctionOperationByOperationCommand request, CancellationToken cancellationToken)
        {
            try
            {
                _repository.DeleteByQuery(q => q.OperationId == request.OperationId);
                if (request.FunctionIds != null && request.FunctionIds.Any())
                {
                    foreach (var item in request.FunctionIds)
                    {
                        _repository.Add(new SysFunctionOperation
                        {
                            Id = Guid.NewGuid(),
                            CreatedAt = DateTime.UtcNow,
                            CreatedBy = request.CurrentUserId.Value,
                            OperationId = request.OperationId!.Value,
                            FunctionId = item
                        });
                    }
                }

                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveSysFunctionOperationByOperationHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
