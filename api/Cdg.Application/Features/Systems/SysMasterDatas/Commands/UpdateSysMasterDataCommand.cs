using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysMasterDatas.Commands
{
    public class UpdateSysMasterDataCommand : AddSysMasterDataCommand, IRequest<ApiResponse>
    { }
    public class UpdateMasterDatumValidator : AbstractValidator<UpdateSysMasterDataCommand>
    {
        private readonly ISysMasterDatumRepository _repository;
        public UpdateMasterDatumValidator(ISysMasterDatumRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).CustomAsync(async (p, context, cancellation) =>
            {
                if (await _repository.ExistsAsync(x => x.Id != p.Id && x.Code == p.Code))
                {
                    context.AddFailure(new ValidationFailure("Code", "Dữ liệu tồn tại."));
                }

                //if (string.IsNullOrEmpty(p.Type))
                //{
                //    context.AddFailure(new ValidationFailure("Type", "Bạn chưa nhập liệu."));
                //}

                if (string.IsNullOrEmpty(p.Code))
                {
                    context.AddFailure(new ValidationFailure("Code", "Bạn chưa nhập liệu."));
                }

                if (string.IsNullOrEmpty(p.Name))
                {
                    context.AddFailure(new ValidationFailure("Name", "Bạn chưa nhập liệu."));
                }

                //if (!p.IsActive.HasValue)
                //{
                //    context.AddFailure(new ValidationFailure("IsActive", "Bạn chưa nhập liệu."));
                //}
            });
        }
    }

    public class UpdateMasterDatumHandler : IRequestHandler<UpdateSysMasterDataCommand, ApiResponse>
    {
        private readonly ISysMasterDatumRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public UpdateMasterDatumHandler(ISysMasterDatumRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(UpdateSysMasterDataCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if (!await _repository.ExistsAsync(x => x.Id == request.Id))
                {
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                }

                SysMasterDatum entity = _mapper.Map<SysMasterDatum>(request); 
                //entity.UpdateBy = request.CurrentUserId!.Value; 
                //entity.UpdateAt = DateTime.UtcNow;

                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysMasterDataDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateMasterDatumHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
