using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysParams.Commands
{
    public class DeleteSysParamCommand : BaseCommand, IRequest<ApiResponse>
    { }
    public class DeleteParamValidator : AbstractValidator<DeleteSysParamCommand>
    {
        public DeleteParamValidator()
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
    public class DeleteParamHandler : IRequestHandler<DeleteSysParamCommand, ApiResponse>
    {
        private readonly ISysParamRepository _repository;
        private readonly IUnitOfWork _unitOfWork;
        public DeleteParamHandler(ISysParamRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteSysParamCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysParam entity = await _repository.GetByIdAsync(request.Id);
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
                await _unitOfWork.LogErrorAsync("DeleteParamHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }

}
