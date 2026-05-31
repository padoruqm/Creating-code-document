using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysPermissionFunctions.Commands
{
    public class SaveSysPermissionFunctionByPermissionCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? PermissionId { get; set; }
        public List<Guid>? FunctionIds { get; set; }
    }
    public class SaveSysPermissionFunctionByPermissionValidator : AbstractValidator<SaveSysPermissionFunctionByPermissionCommand>
    {
        private readonly ISysPermissionFunctionRepository _repository;
        public SaveSysPermissionFunctionByPermissionValidator(ISysPermissionFunctionRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.PermissionId.HasValue)
                {
                    context.AddFailure(new ValidationFailure("PermissionId", "Bạn chưa nhập liệu."));
                }

                //if (!p.FunctionId.HasValue)
                //{
                //    context.AddFailure(new ValidationFailure("FunctionId", "Bạn chưa nhập liệu."));
                //}
            });
        }
    }
    public class SaveSysPermissionFunctionByPermissionHandler : IRequestHandler<SaveSysPermissionFunctionByPermissionCommand, ApiResponse>
    {
        private readonly ISysPermissionFunctionRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public SaveSysPermissionFunctionByPermissionHandler(ISysPermissionFunctionRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(SaveSysPermissionFunctionByPermissionCommand request, CancellationToken cancellationToken)
        {
            try
            {
                _repository.DeleteByQuery(q => q.PermissionId == request.PermissionId);
                if (request.FunctionIds != null && request.FunctionIds.Any())
                {
                    foreach (var item in request.FunctionIds)
                    {
                        _repository.Add(new SysPermissionFunction
                        {
                            Id = Guid.NewGuid(),
                            CreatedAt = DateTime.UtcNow,
                            CreatedBy = request.CurrentUserId!.Value,
                            PermissionId = request.PermissionId!.Value,
                            FunctionId = item
                        });
                    }
                }
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveSysPermissionFunctionByPermissionHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
