using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysContacts.Commands
{
    public class AddSysContactCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public decimal? Topic { get; set; }
        public string? Content { get; set; }
    }

    public class AddSysContactValidator : AbstractValidator<AddSysContactCommand>
    {
        public AddSysContactValidator()
        {
            _ = RuleFor(p => p).Custom((p, context) =>
            {
                if (string.IsNullOrEmpty(p.FullName))
                    context.AddFailure(new ValidationFailure("FullName", "Bạn chưa nhập họ và tên."));

                if (string.IsNullOrEmpty(p.Email))
                    context.AddFailure(new ValidationFailure("Email", "Bạn chưa nhập email."));

                if (!p.Topic.HasValue)
                    context.AddFailure(new ValidationFailure("Topic", "Bạn chưa chọn chủ đề."));

                if (string.IsNullOrEmpty(p.Content))
                    context.AddFailure(new ValidationFailure("Content", "Bạn chưa nhập nội dung."));
            });
        }
    }

    public class AddSysContactHandler : IRequestHandler<AddSysContactCommand, ApiResponse>
    {
        private readonly ISysContactRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public AddSysContactHandler(ISysContactRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(AddSysContactCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysContact entity = _mapper.Map<SysContact>(request);
                entity.Id = Guid.NewGuid();
                entity.CreatedAt = DateTime.UtcNow;

                _repository.Add(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Gửi liên hệ thành công!", entity.Id, 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("AddSysContactHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
