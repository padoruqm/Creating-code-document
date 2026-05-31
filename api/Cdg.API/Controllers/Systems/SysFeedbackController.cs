using Cdg.Application.Features.Systems.SysFeedbacks.Commands;
using Cdg.Application.Features.Systems.SysFeedbacks.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers.Systems
{
    [ApiController]
    [Route("api/system/SysFeedback")]
    public class SysFeedbackController : CommonController
    {
        public SysFeedbackController(IMediator mediator) : base(mediator) { }

        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysFeedbackQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        [HttpGet("{Id}")]
        public async Task<ApiResponse> GetById(Guid Id)
        {
            return await _mediator.Send(new GetSysFeedbackByIdQuery { Id = Id, CurrentUserId = userDto?.Id });
        }

        [AllowAnonymous]
        [HttpGet("Portal")]
        public async Task<ApiResponse> GetPortal([FromQuery] GetPortalSysFeedbackQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        [AllowAnonymous]
        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysFeedbackCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysFeedbackCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            return await _mediator.Send(new DeleteSysFeedbackCommand { Id = Id, CurrentUserId = userDto?.Id });
        }

        [HttpDelete("DeleteMultiple")]
        public async Task<ApiResponse> DeleteMultiple([FromBody] DeleteMultipleSysFeedbackCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }
    }
}
