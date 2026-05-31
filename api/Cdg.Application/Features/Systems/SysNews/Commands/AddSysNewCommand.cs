using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;

namespace Cdg.Application.Features.Systems.SysNews.Commands
{
    public class AddSysNewCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid MasterDataId { get; set; }
        public string Title { get; set; } = null!;
        public string Description { get; set; } = null!;
        public string Content { get; set; } = null!;
        public string Author { get; set; } = null!;
        public int? View { get; set; }
        public DateTime ActiveAt { get; set; }
        public bool IsTypical { get; set; }
        public bool? IsShow { get; set; }
        public bool? IsCheck { get; set; }
        public bool? IsCensor { get; set; }
    }

    public class AddSysNewValidator : AbstractValidator<AddSysNewCommand>
    {
        public AddSysNewValidator()
        {
            RuleFor(p => p).Custom((p, context) =>
            {
                if (p.MasterDataId == Guid.Empty)
                    context.AddFailure(new ValidationFailure("MasterDataId", "Bạn chưa chọn loại tin tức."));
                if (string.IsNullOrEmpty(p.Title))
                    context.AddFailure(new ValidationFailure("Title", "Bạn chưa nhập tiêu đề."));
                if (string.IsNullOrEmpty(p.Author))
                    context.AddFailure(new ValidationFailure("Author", "Bạn chưa nhập tác giả."));
            });
        }
    }

    public class AddSysNewHandler : IRequestHandler<AddSysNewCommand, ApiResponse>
    {
        private readonly ISysNewRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public AddSysNewHandler(ISysNewRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(AddSysNewCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysNew entity = _mapper.Map<SysNew>(request);
                entity.Id = Guid.NewGuid();
                entity.CreatedAt = DateTime.UtcNow;
                entity.CreatedBy = request.CurrentUserId ?? Guid.Empty;

                _repository.Add(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysNewDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("AddSysNewHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
