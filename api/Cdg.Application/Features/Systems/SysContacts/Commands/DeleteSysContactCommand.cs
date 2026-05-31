using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysContacts.Commands
{
    public class DeleteSysContactCommand : BaseCommand, IRequest<ApiResponse> { }

    public class DeleteSysContactValidator : AbstractValidator<DeleteSysContactCommand>
    {
        public DeleteSysContactValidator() { }
    }

    public class DeleteSysContactHandler : IRequestHandler<DeleteSysContactCommand, ApiResponse>
    {
        private readonly ISysContactRepository _repository;
        private readonly IUnitOfWork _unitOfWork;

        public DeleteSysContactHandler(ISysContactRepository repository, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(DeleteSysContactCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysContact entity = await _repository.GetByIdAsync(request.Id);
                if (entity == null)
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");

                _repository.Delete(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("DeleteSysContactHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }
}
