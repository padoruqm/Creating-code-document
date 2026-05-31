using Cdg.Application.Features.Systems.SysNews.Commands;
using Cdg.Application.Features.Systems.SysNews.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [ApiController]
    [Route("api/system/SysNew")]
    public class SysNewController : CommonController
    {
        public SysNewController(IMediator mediator) : base(mediator) { }

        [AllowAnonymous]
        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysNewQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        [HttpGet("{Id}")]
        public async Task<ApiResponse> GetById(Guid Id)
        {
            return await _mediator.Send(new GetSysNewByIdQuery { Id = Id, CurrentUserId = userDto?.Id });
        }

        [AllowAnonymous]
        [HttpGet("{Id}/portal-detail")]
        public async Task<ApiResponse> GetPortalDetail(Guid Id, [FromQuery] int relatedTake = 6)
        {
            return await _mediator.Send(new GetPortalSysNewDetailQuery
            {
                Id = Id,
                RelatedTake = relatedTake,
                CurrentUserId = userDto?.Id
            });
        }

        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysNewCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysNewCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            return await _mediator.Send(new DeleteSysNewCommand { Id = Id, CurrentUserId = userDto?.Id });
        }

        [HttpDelete("DeleteMultiple")]
        public async Task<ApiResponse> DeleteMultiple([FromBody] DeleteMultipleSysNewCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }
    }
}
