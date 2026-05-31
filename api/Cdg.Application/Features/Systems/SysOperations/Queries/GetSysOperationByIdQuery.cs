using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysOperations.Queries
{
    public class GetSysOperationByIdQuery : BaseQuery, IRequest<ApiResponse>
    { }

    public class GetOperationByIdHandler : IRequestHandler<GetSysOperationByIdQuery, ApiResponse>
    {
        private readonly ISysOperationRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetOperationByIdHandler(ISysOperationRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysOperationByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                SysOperation entity = await _repository.GetByQuery(x => x.Id == request.Id, null);
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysOperationDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetOperationByIdHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
