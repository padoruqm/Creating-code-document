using Cdg.Application.Features.Systems.ErrorLogs.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [Route("api/system/ErrorLog")]
    [ApiController]
    public class ErrorLogController : CommonController
    {
        public ErrorLogController(IMediator mediator) : base(mediator)
        {
        }

        [HttpGet()]
        public async Task<ApiResponse> Get([FromQuery] GetErrorLogQuery command)
        {
            var result = await _mediator.Send(command);
            return result;
        }
    }
}
