using Cdg.Application.Features.Systems.SysMenus.Queries;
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

namespace Cdg.Application.Features.Systems.SysMenus
{
    public static class Specification
    {
        #region Predicate
        public static Expression<Func<SysMenu, bool>>? Predicate(GetSysMenuQuery request)
        {
            Expression<Func<SysMenu, bool>> predicate = PredicateBuilder.True<SysMenu>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.Code.ToLower().Contains(request.Filter.ToLower()) 
                    || x.Name.ToLower().Contains(request.Filter.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.Code))
            {
                predicate = predicate.And(x => x.Code.ToLower().Contains(request.Code.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.Name))
            {
                predicate = predicate.And(x => x.Name.ToLower().Contains(request.Name.ToLower()));
            }
            if (!string.IsNullOrEmpty(request.Description))
            {
                predicate = predicate.And(x => x.Description.ToLower().Contains(request.Description.ToLower()));
            }
            if (request.IsParent.HasValue)
            {
                predicate = predicate.And(x => x.IsParent == request.IsParent);
            }
            if (request.ParentId.HasValue)
            {
                predicate = predicate.And(x => x.ParentId == request.ParentId);
            }
            if (request.Module.HasValue)
            {
                predicate = predicate.And(x => x.Module == request.Module);
            }
            return predicate;
        }
        #endregion

        #region Order
        public static Func<IQueryable<SysMenu>, IOrderedQueryable<object>>? Order() => o => o.OrderByDescending(x => x.Module).ThenBy(x => x.Order);
        #endregion

        #region Include
        public static Func<IQueryable<SysMenu>, IIncludableQueryable<SysMenu, object>>? Include() => i => i.Include(x => x.Parent);
        #endregion
    }

}
