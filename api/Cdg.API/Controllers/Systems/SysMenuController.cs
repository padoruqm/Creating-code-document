using Cdg.Application.Features.Systems.SysMenus.Commands;
using Cdg.Application.Features.Systems.SysMenus.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [ApiController]
    [Route("api/system/SysMenu")]
    public class SysMenuController : CommonController
    {
        public SysMenuController(IMediator mediator) : base(mediator)
        { }
        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysMenuQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet]
        [Route("{Id}")]
        public async Task<ApiResponse> Get(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new GetSysMenuByIdQuery() { 
                Id = Id, 
                CurrentUserId = userDto?.Id 
            });
            return result;
        }
        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysMenuCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysMenuCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new DeleteSysMenuCommand { 
                Id = Id, 
                CurrentUserId = userDto?.Id 
            });
            return result;
        }
        [HttpGet("GetMenuTree")]
        public async Task<ApiResponse> GetMenuTree([FromQuery] GetSysMenuTreeQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet("GetMenuByRole")]
        public async Task<ApiResponse> GetMenuByRole([FromQuery] GetSysMenuByCurrentUserIdQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
    }

}
