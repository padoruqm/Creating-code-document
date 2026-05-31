using Cdg.Application.Features.Systems.Notifycations.Commands;
using Cdg.Application.Features.Systems.Notifycations.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers.Systems
{
    [ApiController]
    [Route("api/system/Notifycation")]
    public class NotifycationController : CommonController
    {
        public NotifycationController(IMediator mediator) : base(mediator)
        {
        }

        [HttpGet()]
        public async Task<ApiResponse> Get([FromQuery] GetNotificationQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            var result = await _mediator.Send(command);
            return result;
        }

        [HttpPut("IsRead/{Id}")]
        public async Task<ApiResponse> IsRead(Guid Id)
        {
            var result = await _mediator.Send(new SaveIsReadCommand { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }

        [HttpPut("IsReadAll/{Id}")]
        public async Task<ApiResponse> IsReadAll(Guid Id)
        {
            var result = await _mediator.Send(new SaveIsReadAllCommand { UserId = userDto?.Id, CurrentUserId = userDto?.Id });
            return result;
        }

        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            var result = await _mediator.Send(new DeleteNotificationCommand { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }

        [HttpGet("Count")]
        public async Task<ApiResponse> Count([FromQuery] CountNotificationQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            var result = await _mediator.Send(command);
            return result;
        }
    }
}
