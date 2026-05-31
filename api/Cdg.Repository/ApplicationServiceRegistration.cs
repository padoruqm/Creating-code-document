using Microsoft.Extensions.DependencyInjection;

namespace Cdg.Repository
{
    public static class ApplicationServiceRegistration
    {
        public static IServiceCollection AddApplicationRepositories(this IServiceCollection services)
        {
            services.Scan(s => s.FromCallingAssembly().AddClasses().AsMatchingInterface());
            return services;
        }
    }
}
