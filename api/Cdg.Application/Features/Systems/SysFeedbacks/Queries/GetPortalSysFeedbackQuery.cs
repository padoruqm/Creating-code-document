using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFeedbacks.Queries
{
    public class GetPortalSysFeedbackQuery : GetSysFeedbackQuery
    {
    }

    public class GetPortalSysFeedbackHandler : IRequestHandler<GetPortalSysFeedbackQuery, ApiResponse>
    {
        private readonly ISysFeedbackRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetPortalSysFeedbackHandler(ISysFeedbackRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetPortalSysFeedbackQuery request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.Take == 0) request.Take = 10;

                IReadOnlyList<SysFeedback> list = await _repository.GetAsync(
                    SysFeedbacks.Specification.PortalPredicate(request),
                    SysFeedbacks.Specification.Order(),
                    SysFeedbacks.Specification.Include(),
                    request.Skip,
                    request.Take);

                int count = await _repository.GetCountAsync(SysFeedbacks.Specification.PortalPredicate(request), null);
                List<SysFeedbackDto> lst = list?.Any() == true ? _mapper.Map<List<SysFeedbackDto>>(list) : new();
                return new ApiResponse(false, 200, "Thao tác thành công!", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetPortalSysFeedbackHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }
}
