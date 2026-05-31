//using System;
//using System.Collections.Generic;
//using System.Threading.Tasks;
//using Microsoft.EntityFrameworkCore;
//using Microsoft.EntityFrameworkCore.ChangeTracking;
//using Microsoft.Extensions.DependencyInjection;

//namespace Cdg.Core
//{
//    public class InterceptorManager : IInterceptorManager
//    {
//        private readonly IServiceProvider _serviceProvider;

//        public InterceptorManager(IServiceProvider serviceProvider)
//        {
//            _serviceProvider = serviceProvider;
//        }

//        public async Task Execute(IEnumerable<EntityEntry> changeSet)
//        {
//            foreach (var entry in changeSet)
//            {
//                await ExecuteForEntry(entry);
//            }
//        }

//        public async Task BeforeCommit()
//        {
//            foreach (var interceptor in _serviceProvider.GetServices<IOnBeforeCommit>())
//            {
//                await interceptor.OnBeforeCommit();
//            }
//        }

//        public async Task AfterCommit()
//        {
//            foreach (var interceptor in _serviceProvider.GetServices<IOnAfterCommit>())
//            {
//                await interceptor.OnAfterCommit();
//            }
//        }

//        private async Task ExecuteForEntry(EntityEntry entry)
//        {
//            var entityType = entry.Entity.GetType();

//            switch (entry.State)
//            {
//                case EntityState.Added:
//                    {
//                        var interfaceType = typeof(IOnAdd<>).MakeGenericType(entityType);
//                        var interceptors = _serviceProvider.GetServices(interfaceType);
//                        var method = interfaceType.GetMethod("OnAdd");

//                        foreach (var interceptor in interceptors)
//                        {
//                            if (method != null)
//                                await (Task)method.Invoke(interceptor, new object[] { entry });
//                        }
//                        break;
//                    }

//                case EntityState.Deleted:
//                    {
//                        var interfaceType = typeof(IOnDelete<>).MakeGenericType(entityType);
//                        var interceptors = _serviceProvider.GetServices(interfaceType);
//                        var method = interfaceType.GetMethod("OnDelete");

//                        foreach (var interceptor in interceptors)
//                        {
//                            if (method != null)
//                                await (Task)method.Invoke(interceptor, new object[] { entry });
//                        }
//                        break;
//                    }

//                case EntityState.Modified:
//                    {
//                        var interfaceType = typeof(IOnUpdate<>).MakeGenericType(entityType);
//                        var interceptors = _serviceProvider.GetServices(interfaceType);
//                        var method = interfaceType.GetMethod("OnUpdate");

//                        foreach (var interceptor in interceptors)
//                        {
//                            if (method != null)
//                                await (Task)method.Invoke(interceptor, new object[] { entry });
//                        }
//                        break;
//                    }
//            }
//        }
//    }
//}

using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Reflection;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.Extensions.DependencyInjection;

namespace Cdg.Core
{
    public class InterceptorManager : IInterceptorManager
    {
        private readonly IServiceProvider _serviceProvider;

        // Cache MethodInfo theo interface type để tránh reflection lặp lại
        private static readonly ConcurrentDictionary<Type, MethodInfo?> _methodCache = new();

        public InterceptorManager(IServiceProvider serviceProvider)
        {
            _serviceProvider = serviceProvider;
        }

        public async Task Execute(IEnumerable<EntityEntry> changeSet)
        {
            foreach (var entry in changeSet)
            {
                await ExecuteEntityInterceptor(entry);
            }
        }

        public async Task BeforeCommit()
        {
            foreach (var interceptor in _serviceProvider.GetServices<IOnBeforeCommit>())
                await interceptor.OnBeforeCommit();
        }

        public async Task AfterCommit()
        {
            foreach (var interceptor in _serviceProvider.GetServices<IOnAfterCommit>())
                await interceptor.OnAfterCommit();
        }

        private async Task ExecuteEntityInterceptor(EntityEntry entry)
        {
            var entityType = entry.Entity.GetType();

            switch (entry.State)
            {
                case EntityState.Added:
                    var addType = typeof(IOnAdd<>).MakeGenericType(entityType);
                    var addMethod = _methodCache.GetOrAdd(addType, t => t.GetMethod("OnAdd"));
                    if (addMethod != null)
                        foreach (var interceptor in _serviceProvider.GetServices(addType))
                            await (Task)addMethod.Invoke(interceptor, new object[] { entry.Entity })!;
                    break;

                case EntityState.Modified:
                    var updateType = typeof(IOnUpdate<>).MakeGenericType(entityType);
                    var updateMethod = _methodCache.GetOrAdd(updateType, t => t.GetMethod("OnUpdate"));
                    if (updateMethod != null)
                        foreach (var interceptor in _serviceProvider.GetServices(updateType))
                            await (Task)updateMethod.Invoke(interceptor, new object[] { entry.Entity })!;
                    break;

                case EntityState.Deleted:
                    var deleteType = typeof(IOnDelete<>).MakeGenericType(entityType);
                    var deleteMethod = _methodCache.GetOrAdd(deleteType, t => t.GetMethod("OnDelete"));
                    if (deleteMethod != null)
                        foreach (var interceptor in _serviceProvider.GetServices(deleteType))
                            await (Task)deleteMethod.Invoke(interceptor, new object[] { entry.Entity })!;
                    break;
            }
        }
    }
}