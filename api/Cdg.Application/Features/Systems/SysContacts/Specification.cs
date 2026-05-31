using Cdg.Application.Features.Systems.SysContacts.Queries;
using Cdg.Core;
using Cdg.Domain.Models;
using Microsoft.EntityFrameworkCore.Query;
using System.Linq.Expressions;

namespace Cdg.Application.Features.Systems.SysContacts
{
    public static class Specification
    {
        #region Predicate
        public static Expression<Func<SysContact, bool>>? Predicate(GetSysContactQuery request)
        {
            Expression<Func<SysContact, bool>> predicate = PredicateBuilder.True<SysContact>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x =>
                    x.FullName.ToLower().Contains(request.Filter.ToLower()) ||
                    x.Email.ToLower().Contains(request.Filter.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.FullName))
            {
                predicate = predicate.And(x => x.FullName.ToLower().Contains(request.FullName.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.Email))
            {
                predicate = predicate.And(x => x.Email.ToLower().Contains(request.Email.ToLower()));
            }
            if (request.Topic.HasValue)
            {
                predicate = predicate.And(x => x.Topic == request.Topic.Value);
            }
            return predicate;
        }
        #endregion

        #region Order
        public static Func<IQueryable<SysContact>, IOrderedQueryable<object>>? Order()
            => o => o.OrderByDescending(x => x.CreatedAt);
        #endregion

        #region Include
        public static Func<IQueryable<SysContact>, IIncludableQueryable<SysContact, object>>? Include() => null;
        #endregion
    }
}
