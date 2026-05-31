using Cdg.Application.Features.Systems.SysPermissions.Queries;
using Cdg.Core;
using Cdg.Domain.Models;
using Microsoft.EntityFrameworkCore.Query;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using System.Threading.Tasks;

namespace Cdg.Application.Features.Systems.SysPermissions
{
    public static class Specification
    {
        #region Predicate
        public static Expression<Func<SysPermission, bool>>? Predicate(GetSysPermissionQuery request)
        {
            Expression<Func<SysPermission, bool>> predicate = PredicateBuilder.True<SysPermission>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.Code.ToLower().Contains(request.Filter.ToLower()) || x.Name.ToLower().Contains(request.Filter.ToLower()));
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
            return predicate;
        }
        #endregion

        #region Order
        public static Func<IQueryable<SysPermission>, IOrderedQueryable<object>>? Order() => o => o.OrderBy(x => x.Code);
        #endregion

        #region Include
        public static Func<IQueryable<SysPermission>, IIncludableQueryable<SysPermission, object>>? Include() => /*i => i.Include(x => x.Code)*/null;
        #endregion
    }

}
