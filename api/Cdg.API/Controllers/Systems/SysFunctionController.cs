using Cdg.Application.Features.Systems.SysFunctions.Commands;
using Cdg.Application.Features.Systems.SysFunctions.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [ApiController]
    [Route("api/system/SysFunction")]
    public class SysFunctionController : CommonController
    {
        public SysFunctionController(IMediator mediator) : base(mediator)
        { }
        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysFunctionQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet("{Id}")]
        public async Task<ApiResponse> Get(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new GetSysFunctionByIdQuery()
            {
                Id = Id,
                CurrentUserId = userDto?.Id
            });
            return result;
        }
        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysFunctionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysFunctionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new DeleteSysFunctionCommand
            {
                Id = Id,
                CurrentUserId = userDto?.Id
            });
            return result;
        }

        //[HttpGet("GetFunctionRole/{Id}")]
        //public async Task<ApiResponse> GetFunctionRole(Guid? Id)
        //{
        //    var result = await _mediator.Send(new GetFunctionRoleQuery() 
        //    {
        //          Id = Id,
        //          CurrentUserId = userDto?.Id
        //      });
        //    return result;
        //}

        //[HttpGet("GetFunctionOperation/{Id}")]
        //public async Task<ApiResponse> GetFunctionOperation(Guid? Id)
        //{
        //    var result = await _mediator.Send(new GetFunctionOperationQuery() { 
        //      Id = Id,
        //      CurrentUserId = userDto?.Id
        //      });
        //    return result;
        //}
    }

}
