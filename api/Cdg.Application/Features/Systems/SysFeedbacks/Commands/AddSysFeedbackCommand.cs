using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFeedbacks.Commands
{
    public class AddSysFeedbackCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid? UserId { get; set; }
        public Guid? GuestKey { get; set; }
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Title { get; set; }
        public string? Content { get; set; }
        public decimal Star { get; set; } = 5;
        public bool? IsRecommend { get; set; } = true;
        public Guid? TypeId { get; set; }
        public Guid? StatusId { get; set; }
        public Guid? TargetTypeId { get; set; }
        public Guid? TargetId { get; set; }
        public bool? IsShowPortal { get; set; }
        public bool? IsAnonymous { get; set; }
        public decimal? DisplayOrder { get; set; }
    }

    public class AddSysFeedbackValidator : AbstractValidator<AddSysFeedbackCommand>
    {
        public AddSysFeedbackValidator()
        {
            RuleFor(p => p).Custom((p, context) =>
            {
                if (string.IsNullOrWhiteSpace(p.Content))
                    context.AddFailure(new ValidationFailure("Content", "Bạn chưa nhập nội dung phản hồi."));

                if (p.Star < 1 || p.Star > 5)
                    context.AddFailure(new ValidationFailure("Star", "Số sao phải từ 1 đến 5."));

                if (!p.CurrentUserId.HasValue && string.IsNullOrWhiteSpace(p.FullName))
                    context.AddFailure(new ValidationFailure("FullName", "Bạn chưa nhập họ và tên."));
            });
        }
    }

    public class AddSysFeedbackHandler : IRequestHandler<AddSysFeedbackCommand, ApiResponse>
    {
        private readonly ISysFeedbackRepository _repository;
        private readonly ISysMasterDatumRepository _masterDatumRepository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public AddSysFeedbackHandler(
            ISysFeedbackRepository repository,
            ISysMasterDatumRepository masterDatumRepository,
            IMapper mapper,
            IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _masterDatumRepository = masterDatumRepository ?? throw new ArgumentNullException(nameof(masterDatumRepository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(AddSysFeedbackCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysFeedback entity = _mapper.Map<SysFeedback>(request);
                entity.Id = Guid.NewGuid();
                entity.UserId = request.CurrentUserId ?? request.UserId;
                entity.CreatedAt = DateTime.UtcNow;
                entity.CreatedBy = request.CurrentUserId ?? Guid.Empty;

                if (!entity.StatusId.HasValue)
                {
                    var pendingStatus = await _masterDatumRepository.GetByQuery(x => x.Code == "FEEDBACK_STATUS_PENDING");
                    entity.StatusId = pendingStatus?.Id;
                }

                _repository.Add(entity);
                await _unitOfWork.SaveChangesAsync();

                var created = await _repository.GetByQuery(x => x.Id == entity.Id, SysFeedbacks.Specification.Include());
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysFeedbackDto>(created ?? entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("AddSysFeedbackHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
