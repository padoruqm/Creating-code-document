using Cdg.Application.Features.Systems.SysRoles.Commands;
using Cdg.Application.Features.Systems.SysRoles.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [ApiController]
    [Route("api/system/SysRole")]
    public class SysRoleController : CommonController
    {
        public SysRoleController(IMediator mediator) : base(mediator)
        { }
        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysRoleQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet("{Id}")]
        public async Task<ApiResponse> Get(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new GetSysRoleByIdQuery() { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysRoleCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysRoleCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new DeleteSysRoleCommand { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        //[HttpGet("GetFunctionRole/{Id}")]
        //public async Task<ApiResponse> GetFunctionRole(Guid? Id)
        //{
        //    var result = await _mediator.Send(new GetFunctionRoleQuery() { Id = Id, CurrentUserId = userDto?.Id });
        //    return result;
        //}
        //[HttpGet("GetUserRole/{Id}")]
        //public async Task<ApiResponse> GetUserRole(Guid? Id)
        //{
        //    var result = await _mediator.Send(new GetUserRoleQuery() { Id = Id, CurrentUserId = userDto?.Id });
        //    return result;
        //}
        //[HttpGet("GetPermission/{Id}")]
        //public async Task<ApiResponse> GetPermission(Guid? Id)
        //{
        //    var result = await _mediator.Send(new GetPermissionQuery() { Id = Id, CurrentUserId = userDto?.Id });
        //    return result;
        //}
    }

}
