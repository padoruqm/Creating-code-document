using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFeedbacks.Queries
{
    public class GetSysFeedbackQuery : BaseQuery, IRequest<ApiResponse>
    {
        public Guid? UserId { get; set; }
        public Guid? TypeId { get; set; }
        public Guid? StatusId { get; set; }
        public Guid? TargetTypeId { get; set; }
        public Guid? TargetId { get; set; }
        public bool? IsShowPortal { get; set; }
        public bool? IsRecommend { get; set; }
        public bool? IsAnonymous { get; set; }
        public decimal? Star { get; set; }
    }

    public class GetSysFeedbackHandler : IRequestHandler<GetSysFeedbackQuery, ApiResponse>
    {
        private readonly ISysFeedbackRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysFeedbackHandler(ISysFeedbackRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysFeedbackQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0) request.Take = 10;

                IReadOnlyList<SysFeedback> list = await _repository.GetAsync(
                    SysFeedbacks.Specification.Predicate(request),
                    SysFeedbacks.Specification.Order(),
                    (request.IsCombo.HasValue && request.IsCombo.Value) ? null : SysFeedbacks.Specification.Include(),
                    request.Skip, request.Take);

                int count = await _repository.GetCountAsync(SysFeedbacks.Specification.Predicate(request), null);
                List<SysFeedbackDto> lst = list?.Any() == true ? _mapper.Map<List<SysFeedbackDto>>(list) : new();
                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysFeedbackHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }
}
