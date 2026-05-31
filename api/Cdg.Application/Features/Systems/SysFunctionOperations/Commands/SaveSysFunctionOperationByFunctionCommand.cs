using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFunctionOperations.Commands
{
    public class SaveSysFunctionOperationByFunctionCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? FunctionId { get; set; }
        public List<Guid>? OperationIds { get; set; }
    }
    public class SaveSysFunctionOperationByFunctionValidator : AbstractValidator<SaveSysFunctionOperationByFunctionCommand>
    {
        private readonly ISysFunctionOperationRepository _repository;
        public SaveSysFunctionOperationByFunctionValidator(ISysFunctionOperationRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.FunctionId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("FunctionId", "Bạn chưa nhập liệu."));
                }

                //if (!p.OperationId.HasValue)
                //{
                //    context.AddFailure(new ValidationFailure("OperationId", "Bạn chưa nhập liệu."));
                //}
            });
        }
    }
    public class SaveSysFunctionOperationByFunctionHandler : IRequestHandler<SaveSysFunctionOperationByFunctionCommand, ApiResponse>
    {
        private readonly ISysFunctionOperationRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public SaveSysFunctionOperationByFunctionHandler(ISysFunctionOperationRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(SaveSysFunctionOperationByFunctionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                _repository.DeleteByQuery(q => q.FunctionId == request.FunctionId);
                if (request.OperationIds != null && request.OperationIds.Any())
                {
                    foreach (var item in request.OperationIds)
                    {
                        _repository.Add(new SysFunctionOperation
                        {
                            Id = Guid.NewGuid(),
                            CreatedAt = DateTime.UtcNow,
                            CreatedBy = request.CurrentUserId.Value,
                            FunctionId = request.FunctionId!.Value,
                            OperationId = item
                        });
                    }
                }

                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveSysFunctionOperationByFunctionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
