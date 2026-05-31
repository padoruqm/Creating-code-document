using Cdg.Application.Enums;
using Cdg.Application.Features.Ais.AiChat.Commands;
using Cdg.Application.Features.Ais.AiChat.Queries;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers.Ais
{
    [ApiController]
    [AllowAnonymous]
    [Route("api/ai/Chat")]
    public class AiChatController : CommonController
    {
        public AiChatController(IMediator mediator) : base(mediator) { }

        // SESSION

        [HttpGet("Session")]
        public async Task<ApiResponse> GetSession([FromQuery] GetAiChatSessionQuery query)
        {
            query.CurrentUserId = userDto?.Id;
            query.UserId = userDto?.Id;
            return await _mediator.Send(query);
        }

        [HttpPost("Session")]
        public async Task<ApiResponse> PostSession([FromBody] AddAiChatSessionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            command.UserId = userDto?.Id;
            if (command.CurrentUserId.HasValue)
                command.GuestKey = null;

            return await _mediator.Send(command);
        }

        [HttpPut("Session")]
        public async Task<ApiResponse> PutSession([FromBody] UpdateAiChatSessionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        [HttpDelete("Session")]
        public async Task<ApiResponse> DeleteSession([FromBody] DeleteAiChatSessionCommand command)
        {
            command.CurrentUserId = userDto?.Id;
            return await _mediator.Send(command);
        }

        // MESSAGE

        [HttpGet("Message")]
        public async Task<ApiResponse> GetMessage([FromQuery] GetAiChatMessageQuery query)
        {
            query.CurrentUserId = userDto?.Id;
            return await _mediator.Send(query);
        }

        /// <summary>
        /// Nhận file .py → upload Supabase → gọi AI → sinh file tài liệu (PDF/Word/Markdown)
        /// → upload tài liệu Supabase → trả về user message + assistant message kèm link tải về.
        /// </summary>
        [HttpPost("Message/Upload")]
        public async Task<ApiResponse> UploadAndGenerate(
            [FromQuery] Guid         sessionId,
            [FromQuery] DocumentType documentType,
            [FromQuery] Guid?        guestKey,
            IFormFile                file)
        {
            if (file == null || file.Length == 0)
                return new ApiResponse(true, 400, "File không hợp lệ.");

            if (!file.FileName.EndsWith(".py", StringComparison.OrdinalIgnoreCase))
                return new ApiResponse(true, 400, "Chỉ chấp nhận file .py");

            using var ms = new MemoryStream();
            await file.CopyToAsync(ms);

            var command = new GenerateAiDocumentCommand
            {
                SessionId        = sessionId,
                FileName         = file.FileName,
                FileBytes        = ms.ToArray(),
                FileSizeBytes    = file.Length,
                DocumentType     = documentType,
                GuestKey         = guestKey,
                CurrentUserId    = userDto?.Id,
                CurrentUserIsAdmin = userDto?.IsAdmin ?? false,
            };

            return await _mediator.Send(command);
        }
    }
}
