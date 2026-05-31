using Cdg.Application.Features.Reports.Commands;
using Cdg.Application.Features.Reports.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers.Reports
{
    [ApiController]
    [Route("api/report/Report")]
    public class ReportController : CommonController
    {
        public ReportController(IMediator mediator) : base(mediator) { }

        [HttpGet]
        public async Task<ApiResponse> Get([FromQuery] GetReportQuery command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        [HttpGet("{Id}")]
        public async Task<ApiResponse> GetById(Guid Id)
        {
            return await _mediator.Send(new GetReportByIdQuery { Id = Id, CurrentUserId = userDto?.Id });
        }

        [HttpPost]
        public async Task<ApiResponse> Add([FromBody] AddReportCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        [HttpPut]
        public async Task<ApiResponse> Update([FromBody] UpdateReportCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        [HttpDelete("{Id}")]
        public async Task<ApiResponse> Delete(Guid Id)
        {
            return await _mediator.Send(new DeleteReportCommand { Id = Id, CurrentUserId = userDto?.Id });
        }

        /// <summary>Tổng hợp số liệu từ hệ thống</summary>
        [HttpGet("Synthesize")]
        public async Task<ApiResponse> Synthesize([FromQuery] SynthesizeReportQuery query)
        {
            query.CurrentUserId = userDto?.Id;
            return await _mediator.Send(query);
        }

        /// <summary>Nộp danh sách báo cáo (Status → 1)</summary>
        [HttpPut("Submit")]
        public async Task<ApiResponse> Submit([FromBody] SubmitReportCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        /// <summary>Hủy danh sách báo cáo (Status → -1)</summary>
        [HttpPut("Cancel")]
        public async Task<ApiResponse> Cancel([FromBody] CancelReportCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        /// <summary>Phê duyệt danh sách báo cáo (Status → 2)</summary>
        [HttpPut("Approve")]
        public async Task<ApiResponse> Approve([FromBody] ApproveReportCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        /// <summary>Xuất Excel số liệu các báo cáo được chọn</summary>
        [HttpPost("ExportExcel")]
        public async Task<ApiResponse> ExportExcel([FromBody] ExportReportExcelQuery query)
        {
            query.CurrentUserId = userDto?.Id;
            return await _mediator.Send(query);
        }
    }
}
