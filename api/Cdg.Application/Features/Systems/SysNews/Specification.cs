using Cdg.Application.Features.Systems.SysNews.Queries;
using Cdg.Core;
using Cdg.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Query;
using System.Globalization;
using System.Linq.Expressions;
using System.Text;

namespace Cdg.Application.Features.Systems.SysNews
{
    public static class Specification
    {
        public static Expression<Func<SysNew, bool>>? Predicate(GetSysNewQuery request)
        {
            Expression<Func<SysNew, bool>> predicate = PredicateBuilder.True<SysNew>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                string pattern = BuildLikePattern(request.Filter);
                predicate = predicate.And(BuildFilterPredicate(pattern));
            }
            if (request.MasterDataId.HasValue)
            {
                predicate = predicate.And(x => x.MasterDataId == request.MasterDataId);
            }
            if (request.IsTypical.HasValue)
            {
                predicate = predicate.And(x => x.IsTypical == request.IsTypical);
            }
            if (request.IsShow.HasValue)
            {
                predicate = predicate.And(x => x.IsShow == request.IsShow);
            }
            if (request.IsCheck.HasValue)
            {
                predicate = predicate.And(x => x.IsCheck == request.IsCheck);
            }
            if (request.IsCensor.HasValue)
            {
                predicate = predicate.And(x => x.IsCensor == request.IsCensor);
            }
            return predicate;
        }

        public static Func<IQueryable<SysNew>, IOrderedQueryable<object>>? Order() =>
            o => o.OrderByDescending(x => x.CreatedAt);

        public static Func<IQueryable<SysNew>, IIncludableQueryable<SysNew, object>>? Include() =>
            i => i.Include(x => x.MasterData);

        private static string EscapeLikeKeyword(string keyword)
        {
            return keyword
                .Replace("\\", "\\\\")
                .Replace("%", "\\%")
                .Replace("_", "\\_")
                .Replace("[", "\\[");
        }

        private static string BuildLikePattern(string filter)
        {
            string keyword = EscapeLikeKeyword(NormalizeKeyword(filter));
            return $"%{keyword}%";
        }

        private static Expression<Func<SysNew, bool>> BuildFilterPredicate(string pattern)
        {
            return x =>
                EF.Functions.ILike(EF.Functions.Unaccent(x.Title ?? string.Empty), pattern, "\\") ||
                EF.Functions.ILike(EF.Functions.Unaccent(x.Author ?? string.Empty), pattern, "\\") ||
                EF.Functions.ILike(EF.Functions.Unaccent(x.Description ?? string.Empty), pattern, "\\");
        }

        private static string NormalizeKeyword(string value)
        {
            string normalized = value.Trim().Normalize(NormalizationForm.FormD);
            StringBuilder builder = new();

            foreach (char c in normalized)
            {
                UnicodeCategory category = CharUnicodeInfo.GetUnicodeCategory(c);
                if (category != UnicodeCategory.NonSpacingMark)
                {
                    builder.Append(c);
                }
            }

            return builder.ToString()
                .Replace('đ', 'd')
                .Replace('Đ', 'D')
                .Normalize(NormalizationForm.FormC);
        }
    }
}
