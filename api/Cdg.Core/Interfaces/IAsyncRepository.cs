using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore.Query;

namespace Cdg.Core
{
    public interface IAsyncRepository<T> where T : class
    {
        Task<IReadOnlyList<T>> GetAsync(Expression<Func<T, bool>>? predicate, Func<IQueryable<T>, IOrderedQueryable<object>>? orderBy, Func<IQueryable<T>, IIncludableQueryable<T, object>>? include, int? skip = 0, int? take = int.MaxValue, bool disableTracking = true);

        Task<int> GetCountAsync(Expression<Func<T, bool>>? predicate, Func<IQueryable<T>, IIncludableQueryable<T, object>>? include, bool disableTracking = true);

        Task<int> CountAllAsync();

        Task<int> CountAsync(Expression<Func<T, bool>>? predicate);

        Task<T> GetByIdAsync(Guid entityId);

        Task<T> GetByIdAsync<Tkey>(Tkey entityId);

        Task<bool> ExistsAsync(Expression<Func<T, bool>>? predicate);

        void Add(T entity);

        void Update(T entity);

        void Delete(T entity);

        void Delete(Guid entityId);

        void AddRange(IEnumerable<T> entities);

        void UpdateRange(IEnumerable<T> entities);

        void DeleteMany(IEnumerable<T> entities);

        IQueryable<T> Queryable(Expression<Func<T, bool>>? predicate);

        Task<T> GetByQuery(Expression<Func<T, bool>>? predicate, Func<IQueryable<T>, IIncludableQueryable<T, object>>? include = null);

        Task<List<T>> GetListByQuery(Expression<Func<T, bool>>? predicate, Func<IQueryable<T>, IIncludableQueryable<T, object>>? include = null, Func<IQueryable<T>, IOrderedQueryable<object>>? orderBy = null);

        void DeleteByQuery(Expression<Func<T, bool>>? predicate);
    }
}
