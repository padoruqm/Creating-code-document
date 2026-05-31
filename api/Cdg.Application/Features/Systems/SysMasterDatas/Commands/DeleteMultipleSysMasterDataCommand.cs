using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysMasterDatas.Commands
{
    public class DeleteMultipleSysMasterDataCommand : BaseCommand, IRequest<ApiResponse>
    {
        public List<Guid>? Ids { get; set; }
    }
    public class DeleteMultipleSysMasterDatumValidator : AbstractValidator<DeleteMultipleSysMasterDataCommand>
    {
        private readonly ISysMasterDatumRepository _repository;
        public DeleteMultipleSysMasterDatumValidator(ISysMasterDatumRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (p.Ids == null || p.Ids.Count == 0)
                {
                    context.AddFailure(new ValidationFailure("Ids", "Bạn chưa chọn bản ghi nào."));
                }
            });
        }
    }
    public class DeleteMultipleSysMasterDatumHandler : IRequestHandler<DeleteMultipleSysMasterDataCommand, ApiResponse>
    {
        private readonly ISysMasterDatumRepository _repository;
        private readonly IUnitOfWork _unitOfWork;
        public DeleteMultipleSysMasterDatumHandler(ISysMasterDatumRepository repository,
            IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteMultipleSysMasterDataCommand request, CancellationToken cancellationToken)
        {
            try
            {
                List<SysMasterDatum> entities = await _repository.GetListByQuery(x => request.Ids!.Contains(x.Id));
                if (entities == null)
                {
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                }

                _repository.DeleteMany(entities);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("DeleteMultipleSysMasterDatumHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xóa dữ liệu.");
            }
        }
    }

}
