using Cdg.Application.Features.Systems.SysPermissionFunctions.Queries;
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

namespace Cdg.Application.Features.Systems.SysPermissionFunctions
{
    public static class Specification
    {
        #region Predicate
        public static Expression<Func<SysPermissionFunction, bool>>? Predicate(GetSysPermissionFunctionQuery request)
        {
            Expression<Func<SysPermissionFunction, bool>> predicate = PredicateBuilder.True<SysPermissionFunction>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.Permission.Code.Contains(request.Filter.ToLower()) || x.Permission.Name.Contains(request.Filter.ToLower())
                || x.Function.Code.Contains(request.Filter.ToLower()) || x.Function.Name.Contains(request.Filter.ToLower()));
            }
            if (request.Id.HasValue)
            {
                predicate = predicate.And(x => x.Id == request.Id);
            }
            if (request.PermissionId.HasValue)
            {
                predicate = predicate.And(x => x.PermissionId == request.PermissionId);
            }
            if (request.FunctionId.HasValue)
            {
                predicate = predicate.And(x => x.FunctionId == request.FunctionId);
            }
            return predicate;
        }
        #endregion

        #region Order
        public static Func<IQueryable<SysPermissionFunction>, IOrderedQueryable<object>>? Order() => o => o.OrderBy(x => x.Permission.Code).OrderBy(x => x.Function.Code);
        #endregion

        #region Include
        public static Func<IQueryable<SysPermissionFunction>, IIncludableQueryable<SysPermissionFunction, object>>? Include() => i => i.Include(x => x.Permission).Include(x => x.Function);
        #endregion
    }

}
