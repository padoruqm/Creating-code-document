using Cdg.Application.Features.Systems.SysUserRoles.Commands;
using Cdg.Application.Features.Systems.SysUserRoles.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [ApiController]
    [Route("api/system/SysUserRole")]
    public class SysUserRoleController : CommonController
    {
        public SysUserRoleController(IMediator mediator) : base(mediator)
        { }
        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysUserRoleQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet("{Id}")]
        public async Task<ApiResponse> Get(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new GetSysUserRoleByIdQuery() { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysUserRoleCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysUserRoleCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new DeleteSysUserRoleCommand() { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [HttpPost("SaveByUser")]
        public async Task<ApiResponse> SaveByUser([FromBody] SaveSysUserRoleByUserCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPost("SaveByRole")]
        public async Task<ApiResponse> SaveByRole([FromBody] SaveSysUserRoleByRoleCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
    }

}
