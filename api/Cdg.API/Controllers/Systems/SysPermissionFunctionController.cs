using Cdg.Application.Features.Systems.SysPermissionFunctions.Commands;
using Cdg.Application.Features.Systems.SysPermissionFunctions.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers.Systems
{
    [ApiController]
    [Route("api/system/SysPermissionFunction")]
    public class SysPermissionFunctionController : CommonController
    {
        public SysPermissionFunctionController(IMediator mediator) : base(mediator)
        { }
        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysPermissionFunctionQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet("{Id}")]
        public async Task<ApiResponse> Get(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new GetSysPermissionFunctionByIdQuery() { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysPermissionFunctionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysPermissionFunctionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new DeleteSysPermissionFunctionCommand() { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [HttpPost("SaveByFunction")]
        public async Task<ApiResponse> SaveByFunction([FromBody] SaveSysPermissionFunctionByFunctionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPost("SaveByPermission")]
        public async Task<ApiResponse> SaveByPermission([FromBody] SaveSysPermissionFunctionByPermissionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
    }

}
