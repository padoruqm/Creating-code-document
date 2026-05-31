using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using MediatR;

namespace Cdg.Application.Features.Systems.SysMasterDatas.Commands
{
    public class DeleteSysMasterDataCommand : BaseCommand, IRequest<ApiResponse>
    { }
    public class DeleteMasterDatumValidator : AbstractValidator<DeleteSysMasterDataCommand>
    {
        public DeleteMasterDatumValidator()
        {
            _ = RuleFor(p => p).Custom((p, context) => { });
        }
    }

    public class DeleteMasterDatumHandler : IRequestHandler<DeleteSysMasterDataCommand, ApiResponse>
    {
        private readonly ISysMasterDatumRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public DeleteMasterDatumHandler(ISysMasterDatumRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(DeleteSysMasterDataCommand request, CancellationToken cancellationToken)
        {
            try
            {

                SysMasterDatum entity = await _repository.GetByIdAsync(request.Id);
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
                await _unitOfWork.LogErrorAsync("DeleteMasterDatumHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
