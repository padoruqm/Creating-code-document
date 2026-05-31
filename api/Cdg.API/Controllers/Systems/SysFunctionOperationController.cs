using Cdg.Application.Features.Systems.SysFunctionOperations.Commands;
using Cdg.Application.Features.Systems.SysFunctionOperations.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [ApiController]
    [Route("api/system/SysFunctionOperation")]
    public class SysFunctionOperationController : CommonController
    {
        public SysFunctionOperationController(IMediator mediator) : base(mediator)
        { }

        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysFunctionOperationQuery command)
        {
            command.CurrentUserId = userDto.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }

        [HttpGet("{Id}")]
        public async Task<ApiResponse> Get(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new GetSysFunctionOperationByIdQuery() { 
                Id = Id, 
                CurrentUserId = userDto?.Id 
            });
            return result;
        }

        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysFunctionOperationCommand command)
        {
            command.CurrentUserId = userDto.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }

        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysFunctionOperationCommand command)
        {
            command.CurrentUserId = userDto.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }

        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new DeleteSysFunctionOperationCommand { 
                Id = Id, 
                CurrentUserId = userDto?.Id 
            });
            return result;
        }

        [HttpPost("SaveByFunction")]
        public async Task<ApiResponse> SaveByFunction([FromBody] SaveSysFunctionOperationByFunctionCommand command)
        {
            command.CurrentUserId = userDto.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }

        [HttpPost("SaveByOperation")]
        public async Task<ApiResponse> SaveByOperation([FromBody] SaveSysFunctionOperationByOperationCommand command)
        {
            command.CurrentUserId = userDto.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
    }

}
