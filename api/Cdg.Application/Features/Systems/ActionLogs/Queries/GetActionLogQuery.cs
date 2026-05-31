using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using System.Linq.Expressions;

namespace Cdg.Application.Features.Systems.ActionLogs.Queries
{
    public class GetActionLogQuery : BaseQuery, IRequest<ApiResponse>
    {
        public Guid? UserId { get; set; }
        public string? UserName { get; set; }
        public string? Action { get; set; }
        public string? Message { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
    }
    public class GetActionLogHandler : IRequestHandler<GetActionLogQuery, ApiResponse>
    {
        private readonly IActionLogRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetActionLogHandler(IActionLogRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(GetActionLogQuery request, CancellationToken cancellationToken)
        {
            try
            {
                Expression<Func<ActionLog, bool>> predicate = Apply(request);
                if (request.Take == 0) request.Take = 10;
                Func<IQueryable<ActionLog>, IOrderedQueryable<ActionLog>> orderBy = o => o.OrderByDescending(x => x.CreatedAt);
                var list = await _repository.GetAsync(predicate, orderBy, null, request.Skip, request.Take);
                int count = await _repository.GetCountAsync(predicate, null);
                List<ActionLogDto> lst = new List<ActionLogDto>();
                if (list != null && list.Count > 0)
                    lst = _mapper.Map<List<ActionLogDto>>(list);
                return new ApiResponse(false, 200, string.Empty, lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetActionLogHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
        private Expression<Func<ActionLog, bool>> Apply(GetActionLogQuery request)
        {
            Expression<Func<ActionLog, bool>> predicate = PredicateBuilder.True<ActionLog>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.Action!.ToLower().Contains(request.Filter.ToLower()) || x.UserName.ToLower().Contains(request.Filter.ToLower()));
            }
            if (request.UserId.HasValue)
            {
                predicate = predicate.And(x => x.UserId == request.UserId);
            }
            if (request.FromDate.HasValue)
            {
                var from = DateTime.SpecifyKind(request.FromDate.Value.Date, DateTimeKind.Utc);
                predicate = predicate.And(x => x.CreatedAt >= from);
            }
            if (request.ToDate.HasValue)
            {
                var to = DateTime.SpecifyKind(request.ToDate.Value.Date.AddDays(1), DateTimeKind.Utc);
                predicate = predicate.And(x => x.CreatedAt < to);
            }
            return predicate;
        }
    }

}
