using Cdg.Application.Features.Systems.SysPermissions.Commands;
using Cdg.Application.Features.Systems.SysPermissions.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers.Systems
{
    [ApiController]
    [Route("api/system/SysPermission")]
    public class SysPermissionController : CommonController
    {
        public SysPermissionController(IMediator mediator) : base(mediator)
        { }
        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysPermissionQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet("{Id}")]
        public async Task<ApiResponse> Get(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new GetSysPermissionByIdQuery() { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysPermissionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysPermissionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new DeleteSysPermissionCommand { Id = Id, CurrentUserId = userDto?.Id });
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
