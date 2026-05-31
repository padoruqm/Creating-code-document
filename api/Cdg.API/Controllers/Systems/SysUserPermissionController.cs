using Cdg.Application.Features.Systems.SysUserPermissions.Commands;
using Cdg.Application.Features.Systems.SysUserPermissions.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [ApiController]
    [Route("api/system/SysUserPermission")]
    public class SysUserPermissionController : CommonController
    {
        public SysUserPermissionController(IMediator mediator) : base(mediator)
        { }
        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysUserPermissionQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet("{Id}")]
        public async Task<ApiResponse> Get(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new GetSysUserPermissionByIdQuery() { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysUserPermissionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysUserPermissionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new DeleteSysUserPermissionCommand() { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [HttpPost("SaveByUser")]
        public async Task<ApiResponse> SaveByUser([FromBody] SaveSysUserPermissionByUserCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPost("SaveByPermission")]
        public async Task<ApiResponse> SaveByPermission([FromBody] SaveSysUserPermissionByPermissionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
    }

}
