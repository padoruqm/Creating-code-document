using Cdg.Core;
using Cdg.Core.Exceptions;
using Microsoft.Extensions.Caching.Distributed;
using System.Text.Json;

namespace Cdg.API.Middleware
{
    public class ExceptionHandlingMiddleware : IMiddleware
    {
        private readonly IDistributedCache _cache;

        public ExceptionHandlingMiddleware(IDistributedCache cache) 
            => _cache = cache ?? throw new ArgumentNullException(nameof(cache));

        public async Task InvokeAsync(HttpContext context, RequestDelegate next)
        {
            try
            {
                await next(context);
            }
            catch (Exception e)
            {
                await HandleExceptionAsync(context, e);
            }
        }

        private static async Task HandleExceptionAsync(HttpContext httpContext, Exception exception)
        {
            var code = GetStatusCode(exception);
            if (code == 504)
            {
                httpContext.Response.StatusCode = StatusCodes.Status500InternalServerError;
                await httpContext.Response.WriteAsync(exception.Message);
            }
            else
            {
                var response = new ApiResponse(true, code, exception.Message);
                if (code == 422)
                    response.Data = GetErrors(exception);
                httpContext.Response.ContentType = "application/json";
                httpContext.Response.StatusCode = StatusCodes.Status200OK;
                await httpContext.Response.WriteAsync(JsonSerializer.Serialize(response));
            }
        }

        private static int GetStatusCode(Exception exception) =>
            exception switch
            {
                NotFoundException => StatusCodes.Status404NotFound,
                ValidationException => StatusCodes.Status422UnprocessableEntity,
                DriveNotFoundException => StatusCodes.Status504GatewayTimeout,
                UnauthorizedException => StatusCodes.Status401Unauthorized,
                _ => StatusCodes.Status500InternalServerError
            };


        private static IReadOnlyDictionary<string, string[]>? GetErrors(Exception exception)
        {
            IReadOnlyDictionary<string, string[]>? errors = null;

            if (exception is ValidationException validationException)
            {
                errors = validationException.Errors;
            }

            return errors;
        }
    }
}
