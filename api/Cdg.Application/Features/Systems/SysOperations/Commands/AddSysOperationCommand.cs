using System;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using Cdg.Application.Authorization;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysOperations.Commands
{
    public class AddSysOperationCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? Code { get; set; }
        public string? Name { get; set; }
        public string? Method { get; set; }
        public string? Api { get; set; }
        public string? Description { get; set; }
        public decimal? Type { get; set; }
    }

    public class AddOperationValidator : AbstractValidator<AddSysOperationCommand>
    {
        private readonly ISysOperationRepository _repository;

        public AddOperationValidator(ISysOperationRepository repository)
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

                if (string.IsNullOrEmpty(p.Method))
                {
                    context.AddFailure(new ValidationFailure("Method", "Bạn chưa nhập liệu."));
                }

                if (string.IsNullOrEmpty(p.Api))
                {
                    context.AddFailure(new ValidationFailure("Api", "Bạn chưa nhập liệu."));
                }

                if (string.IsNullOrEmpty(p.Name))
                {
                    context.AddFailure(new ValidationFailure("Name", "Bạn chưa nhập liệu."));
                }

                if (PublicOperationCatalog.IsPermissionBypassOperationCode(p.Code))
                {
                    context.AddFailure(new ValidationFailure("Api", "API này không tham gia phân quyền trong SysOperation."));
                }
            });
        }
    }

    public class AddOperationHandler : IRequestHandler<AddSysOperationCommand, ApiResponse>
    {
        private readonly ISysOperationRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public AddOperationHandler(ISysOperationRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(AddSysOperationCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysOperation entity = _mapper.Map<SysOperation>(request);
                entity.Id = Guid.NewGuid();
                entity.CreatedBy = request.CurrentUserId!.Value;
                entity.CreatedAt = DateTime.UtcNow;

                _repository.Add(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysOperationDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("AddOperationHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
