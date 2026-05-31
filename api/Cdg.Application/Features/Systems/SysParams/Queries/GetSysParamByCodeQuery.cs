using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysParams.Queries
{
    public class GetSysParamByCodeQuery : BaseQuery, IRequest<ApiResponse>
    {
        public string? Code { get; set; }
    }
    public class GetParamByCodeHandler : IRequestHandler<GetSysParamByCodeQuery, ApiResponse>
    {
        private readonly ISysParamRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetParamByCodeHandler(ISysParamRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysParamByCodeQuery request, CancellationToken cancellationToken)
        {
            try
            {
                SysParam entity = await _repository.GetByQuery(x => x.Code == request.Code, null);
                SysParamDto entityDto = new();
                if (entity != null)
                {
                    entityDto = _mapper.Map<SysParamDto>(entity);
                }

                return new ApiResponse(false, 200, "Thao tác thành công!", entityDto, 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetParamByCodeHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
