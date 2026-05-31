using System;
using System.Threading;
using System.Threading.Tasks;
using Cdg.Core;
using MediatR;

namespace Cdg.Core.Behaviours
{
    public class UnhandledExceptionBehaviour<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
        where TRequest : IRequest<TResponse>
    {
        private readonly IUnitOfWork _unitOfWork;

        public UnhandledExceptionBehaviour(IUnitOfWork unitOfWork)
        {
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, 
            CancellationToken cancellationToken)
        {
            try
            {
                return await next();
            }
            catch (Exception exception)
            {
                await _unitOfWork.LogErrorAsync(
                    action: typeof(TRequest).Name,
                    ex: exception,
                    cancellationToken: cancellationToken);

                throw;
            }
        }
    }
}