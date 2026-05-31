using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Cdg.Application.Features.Systems.SysMasterDatas.Queries
{
    public class GetSysMasterDataByIdQuery : BaseQuery, IRequest<ApiResponse>
    { }
    public class GetMasterDatumByIdHandler : IRequestHandler<GetSysMasterDataByIdQuery, ApiResponse>
    {
        private readonly ISysMasterDatumRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public GetMasterDatumByIdHandler(ISysMasterDatumRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(GetSysMasterDataByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                SysMasterDatum entity = await _repository.GetByQuery(x => x.Id == request.Id,
                    s => s.Include(i => i.Parent).Include(i => i.InverseParent.OrderBy(o => o.Value)));
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysMasterDataDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetMasterDatumByIdHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }

}
