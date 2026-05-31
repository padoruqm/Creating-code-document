using Cdg.Application.Features.Systems.SysParams.Commands;
using Cdg.Application.Features.Systems.SysParams.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers.Systems
{
    [ApiController]
    [Route("api/system/SysParam")]
    public class SysParamController : CommonController
    {
        public SysParamController(IMediator mediator) : base(mediator)
        { }
        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysParamQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet("{Id}")]
        public async Task<ApiResponse> Get(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new GetSysParamByIdQuery() { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [AllowAnonymous]
        [HttpGet("GetByCode")]
        public async Task<ApiResponse> GetByCode([FromQuery] GetSysParamByCodeQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysParamCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysParamCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new DeleteSysParamCommand { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
    }

}
