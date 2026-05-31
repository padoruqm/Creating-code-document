using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cdg.Application.Features.Systems.SysNews.Queries
{
    public class GetSysNewByIdQuery : BaseQuery, IRequest<ApiResponse> { }

    public class GetSysNewByIdHandler : IRequestHandler<GetSysNewByIdQuery, ApiResponse>
    {
        private readonly ISysNewRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetSysNewByIdHandler(ISysNewRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetSysNewByIdQuery request, CancellationToken cancellationToken)
        {
            try
            {
                SysNew entity = await _repository.GetByQuery(
                    x => x.Id == request.Id,
                    s => s.Include(i => i.MasterData));
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysNewDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetSysNewByIdHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }
}
