using System;
using System.Linq;
using Cdg.Application.Features.Systems.SysOperations.Queries;
using Cdg.Core;
using Cdg.Domain.Models;
using Microsoft.EntityFrameworkCore.Query;
using System.Linq.Expressions;

namespace Cdg.Application.Features.Systems.SysOperations
{
    public static class Specification
    {
        #region Predicate
        public static Expression<Func<SysOperation, bool>>? Predicate(GetSysOperationQuery request)
        {
            Expression<Func<SysOperation, bool>> predicate = PredicateBuilder.True<SysOperation>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.Code.ToLower().Contains(request.Filter.ToLower()) 
                    || x.Name.ToLower().Contains(request.Filter.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.Code))
            {
                predicate = predicate.And(x => x.Code.Contains(request.Code.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.Name))
            {
                predicate = predicate.And(x => x.Name.Contains(request.Name.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.Description))
            {
                predicate = predicate.And(x => x.Description.Contains(request.Description.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.Api))
            {
                predicate = predicate.And(x => x.Api != null && x.Api.ToLower().Contains(request.Api.ToLower()));
            }
            if (request.Type.HasValue)
            {
                predicate = predicate.And(x => x.Type == request.Type);
            }
            return predicate;
        }
        #endregion

        #region Order
        public static Func<IQueryable<SysOperation>, IOrderedQueryable<object>>? Order() => o => o.OrderBy(x => x.Code);
        #endregion

        #region Include
        public static Func<IQueryable<SysOperation>, IIncludableQueryable<SysOperation, object>>? Include() => null;
        #endregion
    }

}
