using Cdg.Application.Features.Reports.Queries;
using Cdg.Core;
using Cdg.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Query;
using System.Linq.Expressions;

namespace Cdg.Application.Features.Reports
{
    public static class Specification
    {
        #region Predicate
        public static Expression<Func<Report, bool>>? Predicate(GetReportQuery request)
        {
            Expression<Func<Report, bool>> predicate = PredicateBuilder.True<Report>();
            if (!string.IsNullOrEmpty(request.Filter))
                predicate = predicate.And(x => x.Code!.ToLower().Contains(request.Filter.ToLower())
                                            || x.Name.ToLower().Contains(request.Filter.ToLower()));
            if (request.TypeReport.HasValue)
                predicate = predicate.And(x => x.TypeReport == request.TypeReport.Value);
            if (request.Period.HasValue)
                predicate = predicate.And(x => x.Period == request.Period.Value);
            if (request.Year.HasValue)
                predicate = predicate.And(x => x.Year == request.Year.Value);
            if (request.Status.HasValue)
                predicate = predicate.And(x => x.Status == request.Status.Value);
            return predicate;
        }
        #endregion

        #region Order
        public static Func<IQueryable<Report>, IOrderedQueryable<object>>? Order()
            => o => o.OrderByDescending(x => x.Year).ThenByDescending(x => x.Period);
        #endregion

        #region Include
        public static Func<IQueryable<Report>, IIncludableQueryable<Report, object>>? Include()
            => i => i.Include(x => x.ReportDetails);
        #endregion

        /// <summary>Tính ngày bắt đầu và kết thúc của kỳ báo cáo.</summary>
        public static (DateTime From, DateTime To) GetDateRange(decimal typeReport, decimal? period, decimal year)
        {
            int y = (int)year;
            DateTime from, to;
            switch ((int)typeReport)
            {
                case 1: // Tháng
                    int m = (int)(period ?? 1);
                    from = new DateTime(y, m, 1, 0, 0, 0, DateTimeKind.Utc);
                    to   = from.AddMonths(1).AddTicks(-1);
                    break;
                case 2: // Quý
                    int q = (int)(period ?? 1);
                    int startMonth = (q - 1) * 3 + 1;
                    from = new DateTime(y, startMonth, 1, 0, 0, 0, DateTimeKind.Utc);
                    to   = from.AddMonths(3).AddTicks(-1);
                    break;
                default: // Năm
                    from = new DateTime(y, 1, 1, 0, 0, 0, DateTimeKind.Utc);
                    to   = new DateTime(y, 12, 31, 23, 59, 59, DateTimeKind.Utc);
                    break;
            }
            return (from, to);
        }
    }
}
