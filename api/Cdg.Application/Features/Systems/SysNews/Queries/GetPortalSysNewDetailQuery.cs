using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace Cdg.Application.Features.Systems.SysNews.Queries
{
    public class GetPortalSysNewDetailQuery : BaseQuery, IRequest<ApiResponse>
    {
        public int RelatedTake { get; set; } = 6;
    }

    public class GetPortalSysNewDetailHandler : IRequestHandler<GetPortalSysNewDetailQuery, ApiResponse>
    {
        private readonly ISysNewRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetPortalSysNewDetailHandler(ISysNewRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetPortalSysNewDetailQuery request, CancellationToken cancellationToken)
        {
            try
            {
                SysNew? entity = await _repository.GetByQuery(
                    x => x.Id == request.Id && x.IsShow == true,
                    s => s.Include(i => i.MasterData));

                if (entity == null)
                {
                    return new ApiResponse(true, 101, "Dữ liệu không tồn tại.");
                }

                entity.View = (entity.View ?? 0) + 1;
                entity.UpdateAt = DateTime.UtcNow;
                entity.UpdateBy = request.CurrentUserId ?? Guid.Empty;

                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();

                int relatedTake = request.RelatedTake <= 0 ? 6 : request.RelatedTake;

                IReadOnlyList<SysNew> relatedEntities = await _repository.GetAsync(
                    x => x.IsShow == true && x.MasterDataId == entity.MasterDataId && x.Id != entity.Id,
                    q => q.OrderByDescending(x => x.ActiveAt).ThenByDescending(x => x.CreatedAt),
                    i => i.Include(x => x.MasterData),
                    0,
                    relatedTake);

                PortalSysNewDetailDto result = new()
                {
                    News = _mapper.Map<SysNewDto>(entity),
                    RelatedNews = relatedEntities?.Any() == true
                        ? _mapper.Map<List<SysNewDto>>(relatedEntities)
                        : new List<SysNewDto>()
                };

                return new ApiResponse(false, 200, "Thao tác thành công!", result, 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetPortalSysNewDetailHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
    }
}
