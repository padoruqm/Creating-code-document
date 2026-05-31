using Cdg.Application.Features.Systems.SysRoleMenus.Queries;
using Cdg.Core;
using Cdg.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Query;
using System.Linq.Expressions;

namespace Cdg.Application.Features.Systems.SysRoleMenus
{
    public static class Specification
    {
        #region Predicate
        public static Expression<Func<SysRoleMenu, bool>>? Predicate(GetSysRoleMenuQuery request)
        {
            Expression<Func<SysRoleMenu, bool>> predicate = PredicateBuilder.True<SysRoleMenu>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.Role.Code.Contains(request.Filter.ToLower()) 
                    || x.Role.Name.Contains(request.Filter.ToLower())
                    || x.Menu.Code.Contains(request.Filter.ToLower()) 
                    || x.Menu.Name.Contains(request.Filter.ToLower()));
            }
            if (request.Id.HasValue)
            {
                predicate = predicate.And(x => x.Id == request.Id);
            }
            if (request.RoleId.HasValue)
            {
                predicate = predicate.And(x => x.RoleId == request.RoleId);
            }
            if (request.MenuId.HasValue)
            {
                predicate = predicate.And(x => x.MenuId == request.MenuId);
            }
            return predicate;
        }
        #endregion

        #region Order
        public static Func<IQueryable<SysRoleMenu>, IOrderedQueryable<object>>? Order() => o => o.OrderBy(x => x.Role.Code).OrderBy(x => x.Menu.Code);
        #endregion

        #region Include
        public static Func<IQueryable<SysRoleMenu>, IIncludableQueryable<SysRoleMenu, object>>? Include() => i => i.Include(x => x.Role).Include(x => x.Menu);
        #endregion
    }

}
