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
    public class UpdateSysNewCommand : AddSysNewCommand, IRequest<ApiResponse> { }

    public class UpdateSysNewValidator : AbstractValidator<UpdateSysNewCommand>
    {
        public UpdateSysNewValidator()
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

    public class UpdateSysNewHandler : IRequestHandler<UpdateSysNewCommand, ApiResponse>
    {
        private readonly ISysNewRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public UpdateSysNewHandler(ISysNewRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(UpdateSysNewCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if (!await _repository.ExistsAsync(x => x.Id == request.Id))
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");

                SysNew entity = _mapper.Map<SysNew>(request);
                entity.UpdateAt = DateTime.UtcNow;
                entity.UpdateBy = request.CurrentUserId ?? Guid.Empty;

                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysNewDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateSysNewHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
