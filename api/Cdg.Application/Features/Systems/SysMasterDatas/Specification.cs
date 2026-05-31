using Cdg.Application.Features.Systems.SysMasterDatas.Queries;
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

namespace Cdg.Application.Features.Systems.SysMasterDatas
{
    public static class Specification
    {
        #region Predicate
        public static Expression<Func<SysMasterDatum, bool>>? Predicate(GetSysMasterDataQuery request)
        {
            Expression<Func<SysMasterDatum, bool>> predicate = PredicateBuilder.True<SysMasterDatum>();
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
            if (!string.IsNullOrEmpty(request.Type))
            {
                predicate = predicate.And(x => x.Type == request.Type);
            }
            if (!string.IsNullOrEmpty(request.Value))
            {
                predicate = predicate.And(x => x.Value == request.Value);
            }
            if (request.IsParent.HasValue)
            {
                predicate = predicate.And(x => x.IsParent == request.IsParent);
            }
            if (request.ParentId.HasValue)
            {
                predicate = predicate.And(x => x.ParentId == request.ParentId);
            }
            //if (request.IsMain.HasValue)
            //{
            //    predicate = predicate.And(x => x.IsMain == request.IsMain);
            //}
            //if (!string.IsNullOrEmpty(request.Type))
            //{
            //    predicate = predicate.And(x => x.Type!.ToLower().Contains(request.Type.ToLower()));
            //}
            return predicate;
        }
        #endregion

        #region Order
        public static Func<IQueryable<SysMasterDatum>, IOrderedQueryable<object>>? Order() => o => o.OrderBy(x => x.Code);
        #endregion

        #region Include
        public static Func<IQueryable<SysMasterDatum>, IIncludableQueryable<SysMasterDatum, object>>? Include() => i => i.Include(x => x.Parent);
        #endregion
    }

}
