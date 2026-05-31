using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysParams.Queries
{
    public class GetSysParamByIdQuery : BaseQuery, IRequest<ApiResponse>
    { }

    public class GetParamByIdHandler : IRequestHandler<GetSysParamByIdQuery, ApiResponse>
    {
        private readonly ISysParamRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetParamByIdHandler(ISysParamRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysParamByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                SysParam entity = await _repository.GetByQuery(x => x.Id == request.Id, null);
                SysParamDto entityDto = new();
                if (entity != null)
                {
                    entityDto = _mapper.Map<SysParamDto>(entity);
                }

                return new ApiResponse(false, 200, "Thao tác thành công!", entityDto, 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetParamByIdHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
                //return new ApiResponse(true, 101, ex.Message);
            }
        }
    }

}
