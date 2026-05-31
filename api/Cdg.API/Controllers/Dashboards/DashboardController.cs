using Cdg.Application.Features.Dashboards;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [Route("api/dashboard")]
    [ApiController]
    public class DashboardController : CommonController
    {
        public DashboardController(IMediator mediator) : base(mediator) { }

        [HttpGet]
        public async Task<ApiResponse> Get()
        {
            return await _mediator.Send(new GetDashboardQuery());
        }
    }
}
