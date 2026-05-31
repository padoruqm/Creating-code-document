using Cdg.Application.Features.Systems.SysFunctionOperations.Queries;
using Cdg.Core;
using Cdg.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Query;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using System.Threading.Tasks;

namespace Cdg.Application.Features.Systems.SysFunctionOperations
{
    public static class Specification
    {
        #region Predicate
        public static Expression<Func<SysFunctionOperation, bool>>? Predicate(GetSysFunctionOperationQuery request)
        {
            Expression<Func<SysFunctionOperation, bool>> predicate = PredicateBuilder.True<SysFunctionOperation>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.Function.Code.Contains(request.Filter.ToLower()) || x.Function.Name.Contains(request.Filter.ToLower())
                || x.Operation.Code.Contains(request.Filter.ToLower()) || x.Operation.Name.Contains(request.Filter.ToLower()));
            }
            if (request.Id.HasValue)
            {
                predicate = predicate.And(x => x.Id == request.Id);
            }
            if (request.FunctionId.HasValue)
            {
                predicate = predicate.And(x => x.FunctionId == request.FunctionId);
            }
            if (request.OperationId.HasValue)
            {
                predicate = predicate.And(x => x.OperationId == request.OperationId);
            }
            return predicate;
        }
        #endregion

        #region Order
        public static Func<IQueryable<SysFunctionOperation>, IOrderedQueryable<object>>? Order() => o => o.OrderBy(x => x.Function.Code).OrderBy(x => x.Operation.Code);
        #endregion

        #region Include
        public static Func<IQueryable<SysFunctionOperation>, IIncludableQueryable<SysFunctionOperation, object>>? Include() => i => i.Include(x => x.Function).Include(x => x.Operation);
        #endregion
    }

}
