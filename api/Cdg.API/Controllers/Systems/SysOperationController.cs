using Cdg.Application.Features.Systems.SysOperations.Commands;
using Cdg.Application.Features.Systems.SysOperations.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [ApiController]
    [Route("api/system/SysOperation")]
    public class SysOperationController : CommonController
    {
        public SysOperationController(IMediator mediator) : base(mediator)
        { }
        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysOperationQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet("{Id}")]
        public async Task<ApiResponse> Get(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new GetSysOperationByIdQuery()
            { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysOperationCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysOperationCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new DeleteSysOperationCommand { 
                Id = Id, 
                CurrentUserId = userDto?.Id 
            });
            return result;
        }
    }

}
