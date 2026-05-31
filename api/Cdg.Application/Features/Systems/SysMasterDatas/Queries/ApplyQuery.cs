using Cdg.Core;
using Cdg.Domain.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using System.Threading.Tasks;

namespace Cdg.Application.Features.Systems.SysMasterDatas.Queries
{
    public static class ApplyQuery
    {
        public static Expression<Func<SysMasterDatum, bool>> Apply(GetSysMasterDataQuery request)
        {
            Expression<Func<SysMasterDatum, bool>> predicate = PredicateBuilder.True<SysMasterDatum>();
            if (!string.IsNullOrEmpty(request.Filter))
            {
                predicate = predicate.And(x => x.Code.Contains(request.Filter.ToLower()) ||
                x.Name.Contains(request.Filter.ToLower()));
            }

            if (!string.IsNullOrEmpty(request.Name))
            {
                predicate = predicate.And(x => x.Code.Contains(request.Name.ToLower()) ||
                x.Name.Contains(request.Name.ToLower()));
            }

            //if (request.CheckParent.HasValue && request.CheckParent.Value)
            //{
            //    predicate = predicate.And(x => !x.ParentId.HasValue && x.Id != request.Id);
            //}
            if (!string.IsNullOrEmpty(request.Type))
            {
                predicate = predicate.And(x => string.Equals(x.Type, request.Type.ToLower()));
            }

            if (!string.IsNullOrEmpty(request.Code))
            {
                predicate = predicate.And(x => string.Equals(x.Code, request.Code.ToLower()));
            }

            return predicate;
        }
        public static Func<IQueryable<SysMasterDatum>, IOrderedQueryable<SysMasterDatum>> OrderBy()
        {
            static IOrderedQueryable<SysMasterDatum> orderBy(IQueryable<SysMasterDatum> o)
            {
                return o.OrderBy(x => x.Type).ThenBy(t => t.Value).ThenBy(t => t.Code);
            }

            return orderBy;
        }
    }

}
