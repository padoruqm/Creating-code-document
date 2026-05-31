using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;
using Microsoft.Extensions.Configuration;

namespace Cdg.Application.Features.Systems.SysParams.Commands
{
    public class UpdateSysParamCommand : AddSysParamCommand, IRequest<ApiResponse>
    { }
    public class UpdateParamValidator : AbstractValidator<UpdateSysParamCommand>
    {
        private readonly ISysParamRepository _repository;
        public UpdateParamValidator(ISysParamRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).CustomAsync(async (p, context, cancellation) =>
            {
                if (await _repository.ExistsAsync(x => x.Id != p.Id && x.Code == p.Code))
                {
                    context.AddFailure(new ValidationFailure("Code", "Dữ liệu tồn tại."));
                }

                if (string.IsNullOrEmpty(p.Code))
                {
                    context.AddFailure(new ValidationFailure("Code", "Bạn chưa nhập liệu."));
                }

                if (string.IsNullOrEmpty(p.Name))
                {
                    context.AddFailure(new ValidationFailure("Name", "Bạn chưa nhập liệu."));
                }
            });
        }
    }
    public class UpdateParamHandler : IRequestHandler<UpdateSysParamCommand, ApiResponse>
    {
        private readonly ISysParamRepository _repository;
        private readonly IConfiguration _config;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public UpdateParamHandler(ISysParamRepository repository, IConfiguration config, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _config = config ?? throw new ArgumentNullException(nameof(config));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(UpdateSysParamCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysParam entity = _mapper.Map<SysParam>(request); 
                entity.UpdateBy = request.CurrentUserId!.Value; 
                entity.UpdateAt = DateTime.UtcNow;

                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysParamDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateParamHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
