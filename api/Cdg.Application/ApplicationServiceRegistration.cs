using AutoMapper.Internal;
using FluentValidation;
using Cdg.Application.Mappings;
using Cdg.Core.Behaviours;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using System.Reflection;
using Cdg.Core;
using Scrutor;

namespace Cdg.Application
{
    public static class ApplicationServiceRegistration
    {
        public static IServiceCollection AddApplicationServices(this IServiceCollection services)
        {
            services.AddAutoMapper(cfg => cfg.Internal().MethodMappingEnabled = false, typeof(MappingProfile).Assembly);
            services.AddAutoMapper(Assembly.GetExecutingAssembly());
            services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());
            //services.AddMediatR(Assembly.GetExecutingAssembly());
            services.AddMediatR(cfg =>
            {
                cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly());
            });
            services.AddTransient(typeof(IPipelineBehavior<,>), typeof(UnhandledExceptionBehaviour<,>));
            services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehaviour<,>));
            //Service


            services.AddTransient<IUnitOfWork, UnitOfWork>();
            services.AddTransient<IInterceptorManager, InterceptorManager>();
            //services.AddTransient<ICustomRepository, CustomRepository>();
            services.Scan(s => s.FromCallingAssembly().AddClasses().AsMatchingInterface());
            return services;
        }
    }
}
