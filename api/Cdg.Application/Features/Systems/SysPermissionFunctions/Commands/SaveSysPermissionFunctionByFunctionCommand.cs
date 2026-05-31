using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysPermissionFunctions.Commands
{
    public class SaveSysPermissionFunctionByFunctionCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? FunctionId { get; set; }
        public List<Guid>? PermissionIds { get; set; }
    }
    public class SaveSysPermissionFunctionByFunctionValidator : AbstractValidator<SaveSysPermissionFunctionByFunctionCommand>
    {
        private readonly ISysPermissionFunctionRepository _repository;
        public SaveSysPermissionFunctionByFunctionValidator(ISysPermissionFunctionRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.FunctionId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("FunctionId", "Bạn chưa nhập liệu."));
                }

                //if (!p.PermissionId.HasValue)
                //{
                //    context.AddFailure(new ValidationFailure("PermissionId", "Bạn chưa nhập liệu."));
                //}
            });
        }
    }
    public class SaveSysPermissionFunctionByFunctionHandler : IRequestHandler<SaveSysPermissionFunctionByFunctionCommand, ApiResponse>
    {
        private readonly ISysPermissionFunctionRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public SaveSysPermissionFunctionByFunctionHandler(ISysPermissionFunctionRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(SaveSysPermissionFunctionByFunctionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                _repository.DeleteByQuery(q => q.FunctionId == request.FunctionId);
                if (request.PermissionIds != null && request.PermissionIds.Any())
                {
                    foreach (var item in request.PermissionIds)
                    {
                        _repository.Add(new SysPermissionFunction
                        {
                            Id = Guid.NewGuid(),
                            CreatedAt = DateTime.UtcNow,
                            CreatedBy = request.CurrentUserId!.Value,
                            FunctionId = request.FunctionId!.Value,
                            PermissionId = item
                        });
                    }
                }
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveSysPermissionFunctionByFunctionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
