using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFunctions.Commands
{
    public class DeleteSysFunctionCommand : BaseCommand, IRequest<ApiResponse>
    { }
    public class DeleteSysFunctionValidator : AbstractValidator<DeleteSysFunctionCommand>
    {
        public DeleteSysFunctionValidator()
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
    public class DeleteSysFunctionHandler : IRequestHandler<DeleteSysFunctionCommand, ApiResponse>
    {
        private readonly ISysFunctionRepository _repository;
        private readonly ISysPermissionFunctionRepository _roleRepository;
        private readonly ISysFunctionOperationRepository _operationRepository;
        private readonly IUnitOfWork _unitOfWork;
        public DeleteSysFunctionHandler(ISysFunctionRepository repository, ISysPermissionFunctionRepository roleRepository, ISysFunctionOperationRepository operationRepository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _roleRepository = roleRepository ?? throw new ArgumentNullException(nameof(roleRepository));
            _operationRepository = operationRepository ?? throw new ArgumentNullException(nameof(operationRepository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteSysFunctionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysFunction entity = await _repository.GetByIdAsync(request.Id);
                if (entity == null)
                {
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                }

                _roleRepository.DeleteByQuery(x => x.FunctionId == entity.Id);
                _operationRepository.DeleteByQuery(x => x.FunctionId == entity.Id);
                _repository.Delete(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("DeleteSysFunctionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }

}
