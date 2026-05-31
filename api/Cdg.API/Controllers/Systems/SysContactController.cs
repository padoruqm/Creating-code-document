using Cdg.Application.Features.Systems.SysContacts.Commands;
using Cdg.Application.Features.Systems.SysContacts.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers.Systems
{
    [ApiController]
    [Route("api/system/SysContact")]
    public class SysContactController : CommonController
    {
        public SysContactController(IMediator mediator) : base(mediator) { }

        /// <summary>Admin: danh sách liên hệ</summary>
        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysContactQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        /// <summary>Admin: chi tiết theo Id</summary>
        [HttpGet("{Id}")]
        public async Task<ApiResponse> GetById(Guid Id)
        {
            return await _mediator.Send(new GetSysContactByIdQuery { Id = Id, CurrentUserId = userDto?.Id });
        }

        /// <summary>Public: người dùng gửi liên hệ</summary>
        [AllowAnonymous]
        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysContactCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        /// <summary>Admin: xóa liên hệ</summary>
        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            return await _mediator.Send(new DeleteSysContactCommand { Id = Id, CurrentUserId = userDto?.Id });
        }
    }
}
