using Cdg.Application.Features.Systems.SysMasterDatas.Commands;
using Cdg.Application.Features.Systems.SysMasterDatas.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [ApiController]
    [Route("api/system/SysMasterData")]
    public class SysMasterDataController : CommonController
    {
        public SysMasterDataController(IMediator mediator) : base(mediator)
        { }
        [AllowAnonymous]
        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetSysMasterDataQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet("{Id}")]
        public async Task<ApiResponse> Get(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new GetSysMasterDataByIdQuery() { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddSysMasterDataCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateSysMasterDataCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            ApiResponse result = await _mediator.Send(new DeleteSysMasterDataCommand { Id = Id, CurrentUserId = userDto?.Id });
            return result;
        }
        [HttpDelete("DeleteMultiple")]
        public async Task<ApiResponse> DeleteMultiple([FromBody] DeleteMultipleSysMasterDataCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            ApiResponse result = await _mediator.Send(command);
            return result;
        }
        [HttpGet("GetByCode/{Code}")]
        public async Task<ApiResponse> GetByCode(string Code)
        {
            var result = await _mediator.Send(new GetSysMasterDataByCodeQuery() { Code = Code });
            return result;
        }
    }

}
