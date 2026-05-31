using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using System.Threading.Tasks;

namespace Cdg.Application.Features.Systems.ErrorLogs.Queries
{
    public class GetErrorLogQuery : BaseQuery, IRequest<ApiResponse>
    {
        public string? Action { get; set; }
        public string? Message { get; set; }
        public string? InnerException { get; set; }
    }
    public class GetErrorLogHandler : IRequestHandler<GetErrorLogQuery, ApiResponse>
    {
        private readonly IErrorLogRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public GetErrorLogHandler(IErrorLogRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(GetErrorLogQuery request, CancellationToken cancellationToken)
        {
            try
            {
                Expression<Func<ErrorLog, bool>> predicate = Apply(request);
                if (request.Take == 0) request.Take = 10;
                Func<IQueryable<ErrorLog>, IOrderedQueryable<ErrorLog>> orderBy = o => o.OrderByDescending(x => x.CreatedAt);
                var list = await _repository.GetAsync(predicate, orderBy, null, request.Skip, request.Take);
                int count = await _repository.GetCountAsync(predicate, null);
                List<ErrorLogDto> lst = new List<ErrorLogDto>();
                if (list != null && list.Count > 0)
                    lst = _mapper.Map<List<ErrorLogDto>>(list);
                return new ApiResponse(false, 200, string.Empty, lst, count);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetErrorLogHandler", ex);
                return new ApiResponse(true, 101, "Lỗi truy xuất dữ liệu.");
            }
        }
        private Expression<Func<ErrorLog, bool>> Apply(GetErrorLogQuery request)
        {
            Expression<Func<ErrorLog, bool>> predicate = PredicateBuilder.True<ErrorLog>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.Action!.ToLower().Contains(request.Filter.ToLower()) 
                    || x.Message.ToLower().Contains(request.Filter.ToLower()));
            }
            return predicate;
        }
    }

}
