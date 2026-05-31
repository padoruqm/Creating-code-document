using AutoMapper;
using Cdg.Core;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysFeedbacks.Queries
{
    public class GetSysFeedbackByIdQuery : BaseQuery, IRequest<ApiResponse> { }

    public class GetSysFeedbackByIdHandler : IRequestHandler<GetSysFeedbackByIdQuery, ApiResponse>
    {
        private readonly ISysFeedbackRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysFeedbackByIdHandler(ISysFeedbackRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysFeedbackByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var entity = await _repository.GetByQuery(x => x.Id == request.Id, SysFeedbacks.Specification.Include());
                if (entity == null)
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");

                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysFeedbackDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysFeedbackByIdHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }
}
