using Cdg.Application.Features.Systems.SysUserPermissions.Queries;
using Cdg.Core;
using Cdg.Domain.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Query;
using System.Linq.Expressions;

namespace Cdg.Application.Features.Systems.SysUserPermissions
{
    public static class Specification
    {
        #region Predicate
        public static Expression<Func<SysUserPermission, bool>>? Predicate(GetSysUserPermissionQuery request)
        {
            Expression<Func<SysUserPermission, bool>> predicate = PredicateBuilder.True<SysUserPermission>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.User.UserName.Contains(request.Filter.ToLower())
                    || x.Permission.Code.Contains(request.Filter.ToLower()) 
                    || x.Permission.Name.Contains(request.Filter.ToLower()));
            }
            if (request.Id.HasValue)
            {
                predicate = predicate.And(x => x.Id == request.Id);
            }
            if (request.UserId.HasValue)
            {
                predicate = predicate.And(x => x.UserId == request.UserId);
            }
            if (request.PermissionId.HasValue)
            {
                predicate = predicate.And(x => x.PermissionId == request.PermissionId);
            }
            return predicate;
        }
        #endregion

        #region Order
        public static Func<IQueryable<SysUserPermission>, IOrderedQueryable<object>>? Order() => o => o.OrderBy(x => x.User.UserName).OrderBy(x => x.Permission.Code);
        #endregion

        #region Include
        public static Func<IQueryable<SysUserPermission>, IIncludableQueryable<SysUserPermission, object>>? Include() => i => i.Include(x => x.User).Include(x => x.Permission);
        #endregion
    }

}
