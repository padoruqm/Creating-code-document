using Cdg.Application.Features.Systems.SysUserRoles.Queries;
using Cdg.Core;
using Cdg.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Query;
using System.Linq.Expressions;

namespace Cdg.Application.Features.Systems.SysUserRoles
{
    public static class Specification
    {
        #region Predicate
        public static Expression<Func<SysUserRole, bool>>? Predicate(GetSysUserRoleQuery request)
        {
            Expression<Func<SysUserRole, bool>> predicate = PredicateBuilder.True<SysUserRole>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.User.UserName.Contains(request.Filter.ToLower())
                || x.Role.Code.Contains(request.Filter.ToLower()) || x.Role.Name.Contains(request.Filter.ToLower()));
            }
            if (request.Id.HasValue)
            {
                predicate = predicate.And(x => x.Id == request.Id);
            }
            if (request.UserId.HasValue)
            {
                predicate = predicate.And(x => x.UserId == request.UserId);
            }
            if (request.RoleId.HasValue)
            {
                predicate = predicate.And(x => x.RoleId == request.RoleId);
            }
            return predicate;
        }
        #endregion

        #region Order
        public static Func<IQueryable<SysUserRole>, IOrderedQueryable<object>>? Order() => o => o.OrderBy(x => x.User.UserName).OrderBy(x => x.Role.Code);
        #endregion

        #region Include
        public static Func<IQueryable<SysUserRole>, IIncludableQueryable<SysUserRole, object>>? Include() => i => i.Include(x => x.User).Include(x => x.Role);
        #endregion
    }

}
