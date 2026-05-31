using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using System.Linq.Expressions;

namespace Cdg.Application.Features.Systems.Notifycations.Queries
{
    public class GetNotificationQuery : BaseQuery, IRequest<ApiResponse>
    {
        public Guid? UserId { get; set; }
        public string? Title { get; set; }
        public string? Content { get; set; }
        public string? Path { get; set; }
        public bool? IsRead { get; set; }
    }

    public class GetNotificationHandler : IRequestHandler<GetNotificationQuery, ApiResponse>
    {
        private readonly INotifycationRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetNotificationHandler(INotifycationRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetNotificationQuery request, CancellationToken cancellationToken)
        {
            try
            {
                Expression<Func<Notifycation, bool>> predicate = Apply(request);
                if (request.Take == 0) request.Take = 20;

                Func<IQueryable<Notifycation>, IOrderedQueryable<Notifycation>> orderBy =
                    o => o.OrderBy(x => x.IsRead).ThenByDescending(x => x.CreatedAt);
                var list = await _repository.GetAsync(predicate, orderBy, null, request.Skip, request.Take);
                int count = await _repository.GetCountAsync(predicate, null);

                List<NotifycationDto> lst = new List<NotifycationDto>();
                if (list != null && list.Count > 0)
                    lst = _mapper.Map<List<NotifycationDto>>(list);
                return new ApiResponse(false, 200, "", lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetNotificationHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }

        private Expression<Func<Notifycation, bool>> Apply(GetNotificationQuery request)
        {
            Expression<Func<Notifycation, bool>> predicate = PredicateBuilder.True<Notifycation>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.Title!.ToLower().Contains(request.Filter.ToLower()) || x.Content!.ToLower().Contains(request.Filter.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.Title))
            {
                predicate = predicate.And(x => x.Title!.ToLower().Contains(request.Title.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.Content))
            {
                predicate = predicate.And(x => x.Content!.ToLower().Contains(request.Content.ToLower()));
            }
            if (request.IsRead.HasValue)
            {
                predicate = predicate.And(x => x.IsRead == request.IsRead);
            }
            if (request.UserId.HasValue)
            {
                predicate = predicate.And(x => x.UserId == request.UserId);
            }
            if (request.CurrentUserId.HasValue)
            {
                predicate = predicate.And(x => x.UserId == request.CurrentUserId);
            }
            return predicate;
        }
    }
}
