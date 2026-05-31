using AutoMapper;
using Cdg.Core;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cdg.Application.Features.Systems.SysMasterDatas.Queries
{
    public class GetSysMasterDataByCodeQuery : BaseQuery, IRequest<ApiResponse>
    {
        public string? Code { get; set; }
    }

    public class GetSysMasterDataByCodeHandler : IRequestHandler<GetSysMasterDataByCodeQuery, ApiResponse>
    {
        private readonly ISysMasterDatumRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysMasterDataByCodeHandler(ISysMasterDatumRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
            _unitOfWork = unitOfWork;
        }

        public async Task<ApiResponse> Handle(GetSysMasterDataByCodeQuery request, CancellationToken cancellationToken)
        {
            try
            {
                //var entity = await _repository.GetByQuery(x => x.Code.ToLower().Contains(request.Code.ToLower()), i => i.Include(x => x.Parent).Include(x => x.InverseParent));
                var entity = await _repository.GetByQuery(x => x.Code.ToLower() == request.Code.ToLower(), 
                    i => i.Include(x => x.Parent).Include(x => x.InverseParent));
                return new ApiResponse(false, 200, string.Empty, _mapper.Map<SysMasterDataDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysMasterDataByIdHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");

            }
        }
    }

}
