using Cdg.Application.Features.Systems.SysFeedbacks.Queries;
using Cdg.Core;
using Cdg.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Query;
using System.Globalization;
using System.Linq.Expressions;
using System.Text;

namespace Cdg.Application.Features.Systems.SysFeedbacks
{
    public static class Specification
    {
        public static Expression<Func<SysFeedback, bool>>? Predicate(GetSysFeedbackQuery request)
        {
            Expression<Func<SysFeedback, bool>> predicate = PredicateBuilder.True<SysFeedback>();

            if (!string.IsNullOrEmpty(request.Filter))
            {
                string pattern = BuildLikePattern(request.Filter);
                predicate = predicate.And(BuildFilterPredicate(pattern));
            }

            if (request.TypeId.HasValue)
            {
                predicate = predicate.And(x => x.TypeId == request.TypeId);
            }

            if (request.StatusId.HasValue)
            {
                predicate = predicate.And(x => x.StatusId == request.StatusId);
            }

            if (request.TargetTypeId.HasValue)
            {
                predicate = predicate.And(x => x.TargetTypeId == request.TargetTypeId);
            }

            if (request.IsShowPortal.HasValue)
            {
                predicate = predicate.And(x => x.IsShowPortal == request.IsShowPortal);
            }

            if (request.IsRecommend.HasValue)
            {
                predicate = predicate.And(x => x.IsRecommend == request.IsRecommend);
            }

            if (request.IsAnonymous.HasValue)
            {
                predicate = predicate.And(x => x.IsAnonymous == request.IsAnonymous);
            }

            if (request.Star.HasValue)
            {
                predicate = predicate.And(x => x.Star == request.Star.Value);
            }

            if (request.UserId.HasValue)
            {
                predicate = predicate.And(x => x.UserId == request.UserId);
            }

            if (request.TargetId.HasValue)
            {
                predicate = predicate.And(x => x.TargetId == request.TargetId);
            }

            return predicate;
        }

        public static Expression<Func<SysFeedback, bool>> PortalPredicate(GetPortalSysFeedbackQuery request)
        {
            Expression<Func<SysFeedback, bool>> predicate = x =>
                x.IsShowPortal == true &&
                x.Status != null &&
                x.Status.Value == "APPROVED" &&
                (x.TargetType == null || x.TargetType.Value == "PORTAL");

            if (!string.IsNullOrEmpty(request.Filter))
            {
                string pattern = BuildLikePattern(request.Filter);
                predicate = predicate.And(BuildFilterPredicate(pattern));
            }

            if (request.TypeId.HasValue)
            {
                predicate = predicate.And(x => x.TypeId == request.TypeId);
            }

            if (request.Star.HasValue)
            {
                predicate = predicate.And(x => x.Star == request.Star.Value);
            }

            if (request.TargetId.HasValue)
            {
                predicate = predicate.And(x => x.TargetId == request.TargetId);
            }

            return predicate;
        }

        public static Func<IQueryable<SysFeedback>, IOrderedQueryable<object>>? Order() =>
            o => o.OrderBy(x => x.DisplayOrder ?? 0).ThenByDescending(x => x.CreatedAt);

        public static Func<IQueryable<SysFeedback>, IIncludableQueryable<SysFeedback, object>>? Include() =>
            i => i.Include(x => x.Type)
                  .Include(x => x.Status)
                  .Include(x => x.TargetType)
                  .Include(x => x.User)!;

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

        private static Expression<Func<SysFeedback, bool>> BuildFilterPredicate(string pattern)
        {
            return x =>
                EF.Functions.ILike(EF.Functions.Unaccent(x.FullName ?? string.Empty), pattern, "\\") ||
                EF.Functions.ILike(EF.Functions.Unaccent(x.Email ?? string.Empty), pattern, "\\") ||
                EF.Functions.ILike(EF.Functions.Unaccent(x.PhoneNumber ?? string.Empty), pattern, "\\") ||
                EF.Functions.ILike(EF.Functions.Unaccent(x.Title ?? string.Empty), pattern, "\\") ||
                EF.Functions.ILike(EF.Functions.Unaccent(x.Content ?? string.Empty), pattern, "\\");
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
