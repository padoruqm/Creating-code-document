using AutoMapper;
using Cdg.Core;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFeedbacks.Commands
{
    public class UpdateSysFeedbackCommand : AddSysFeedbackCommand, IRequest<ApiResponse>
    {
    }

    public class UpdateSysFeedbackValidator : AbstractValidator<UpdateSysFeedbackCommand>
    {
        public UpdateSysFeedbackValidator()
        {
            RuleFor(p => p).Custom((p, context) =>
            {
                if (!p.Id.HasValue || p.Id == Guid.Empty)
                    context.AddFailure(new ValidationFailure("Id", "Dữ liệu không tồn tại."));

                if (string.IsNullOrWhiteSpace(p.Content))
                    context.AddFailure(new ValidationFailure("Content", "Bạn chưa nhập nội dung phản hồi."));

                if (p.Star < 1 || p.Star > 5)
                    context.AddFailure(new ValidationFailure("Star", "Số sao phải từ 1 đến 5."));
            });
        }
    }

    public class UpdateSysFeedbackHandler : IRequestHandler<UpdateSysFeedbackCommand, ApiResponse>
    {
        private readonly ISysFeedbackRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public UpdateSysFeedbackHandler(ISysFeedbackRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(UpdateSysFeedbackCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var existing = await _repository.GetByIdAsync(request.Id);
                if (existing == null)
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");

                _mapper.Map(request, existing);

                existing.UserId = request.UserId ?? existing.UserId;
                existing.GuestKey = request.GuestKey ?? existing.GuestKey;
                existing.CreatedAt = existing.CreatedAt;
                existing.CreatedBy = existing.CreatedBy;
                existing.UpdateAt = DateTime.UtcNow;
                existing.UpdateBy = request.CurrentUserId ?? Guid.Empty;

                _repository.Update(existing);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysFeedbackDto>(existing), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateSysFeedbackHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
