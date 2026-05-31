using Cdg.Application.Features.Systems.SysRoleMenus.Commands;
using Cdg.Application.Features.Systems.SysRoleMenus.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers.Systems
{
    [ApiController]
    [Route("api/system/SysRoleMenu")]
    public class SysRoleMenuController : CommonController
    {
        public SysRoleMenuController(IMediator mediator) : base(mediator)
        { }
        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysRoleMenuQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet("{Id}")]
        public async Task<ApiResponse> Get(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new GetSysRoleMenuByIdQuery() { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysRoleMenuCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysRoleMenuCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new DeleteSysRoleMenuCommand { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [HttpGet("GetByRole")]
        public async Task<ApiResponse> GetByRole([FromQuery] GetSysRoleMenuByRoleQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPost("SaveByRole")]
        public async Task<ApiResponse> SaveByRole([FromBody] SaveSysRoleMenuByRoleCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet("GetByMenu")]
        public async Task<ApiResponse> GetByMenu([FromQuery] GetSysRoleMenuByMenuQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPost("SaveByMenu")]
        public async Task<ApiResponse> SaveByMenu([FromBody] SaveSysRoleMenuByMenuCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
    }

}
