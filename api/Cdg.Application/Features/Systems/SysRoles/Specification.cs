using Cdg.Application.Features.Systems.SysRoles.Queries;
using Cdg.Core;
using Cdg.Domain.Models;
using Microsoft.EntityFrameworkCore.Query;
using System.Linq.Expressions;

namespace Cdg.Application.Features.Systems.SysRoles
{
    public static class Specification
    {
        #region Predicate
        public static Expression<Func<SysRole, bool>>? Predicate(GetSysRoleQuery request)
        {
            Expression<Func<SysRole, bool>> predicate = PredicateBuilder.True<SysRole>();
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
        public static Func<IQueryable<SysRole>, IOrderedQueryable<object>>? Order() => o => o.OrderBy(x => x.Code);
        #endregion

        #region Include
        public static Func<IQueryable<SysRole>, IIncludableQueryable<SysRole, object>>? Include() => /*i => i.Include(x => x.Code)*/null;
        #endregion
    }

}
