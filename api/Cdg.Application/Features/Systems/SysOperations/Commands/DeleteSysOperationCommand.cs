using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysOperations.Commands
{
    public class DeleteSysOperationCommand : BaseCommand, IRequest<ApiResponse>
    { }
    public class DeleteOperationValidator : AbstractValidator<DeleteSysOperationCommand>
    {
        public DeleteOperationValidator()
        {
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                //if (string.IsNullOrEmpty(p.Code))
                //    context.AddFailure(new ValidationFailure("Code", "Bạn chưa nhập liệu."));
                //if (string.IsNullOrEmpty(p.Name))
                //    context.AddFailure(new ValidationFailure("Name", "Bạn chưa nhập liệu."));
            });
        }
    }
    public class DeleteOperationHandler : IRequestHandler<DeleteSysOperationCommand, ApiResponse>
    {
        private readonly ISysOperationRepository _repository;
        private readonly IUnitOfWork _unitOfWork;
        public DeleteOperationHandler(ISysOperationRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteSysOperationCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysOperation entity = await _repository.GetByIdAsync(request.Id);
                if (entity == null)
                {
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                }

                _repository.Delete(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("DeleteOperationHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }

}
