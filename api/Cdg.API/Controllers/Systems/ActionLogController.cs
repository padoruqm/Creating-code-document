using Cdg.Application.Features.Systems.ActionLogs.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [Route("api/system/ActionLog")]
    [ApiController]
    public class ActionLogController : CommonController
    {
        public ActionLogController(IMediator mediator) : base(mediator)
        {
        }

        [HttpGet()]
        public async Task<ApiResponse> Get([FromQuery] GetActionLogQuery command)
        {
            var result = await _mediator.Send(command);
            return result;
        }

        [HttpGet("ExportExcel")]
        public async Task<ApiResponse> ExportExcel([FromQuery] ExportActionLogExcelQuery command)
        {
            var result = await _mediator.Send(command);
            return result;
        }
    }
}
