using Cdg.Application.Features.Systems.SysUsers.Auths;
using Cdg.Application.Features.Systems.SysUsers.Commands;
using Cdg.Application.Features.Systems.SysUsers.Queries;
using Cdg.Application.Services.Interfaces;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [ApiController]
    [Route("api/system/SysUser")]
    public class SysUserController : CommonController
    {
        private readonly IFileService _fileService;

        public SysUserController(IMediator mediator, IFileService fileService) : base(mediator)
        {
            _fileService = fileService;
        }

        [HttpGet()]
        public async Task<ApiResponse> Get([FromQuery] GetSysUserQuery command)
        {
            var result = await _mediator.Send(command);
            return result;
        }

        [HttpGet("{Id}")]
        public async Task<ApiResponse> Get(Guid Id)
        {
            var result = await _mediator.Send(new GetSysUserByIdQuery()
            {
                Id = Id,
                CurrentUserId = userDto?.Id
            });
            return result;
        }

        [HttpGet("GetTreeSystem")]
        public async Task<ApiResponse> GetTreeSystem()
        {
            return await _mediator.Send(new GetSysUserTreeSystemQuery());
        }

        /// <summary>
        /// Tạo mới hoặc cập nhật tài khoản người dùng
        /// </summary>
        [HttpPut("Save")]
        public async Task<ApiResponse> Save([FromBody] SaveSysUserCommand command)
        {
            command.CurrentUserId = userDto.Id;
            var result = await _mediator.Send(command);
            return result;
        }

        /// <summary>
        /// Đặt mật khẩu về mặc định (Abc@#123)
        /// </summary>
        [HttpPut("ResetPassword")]
        public async Task<ApiResponse> ResetPassword([FromBody] ResetPasswordSysUserCommand command)
        {
            command.CurrentUserId = userDto.Id;
            var result = await _mediator.Send(command);
            return result;
        }

        [HttpPut("Lock")]
        public async Task<ApiResponse> Lock([FromBody] LockSysUserCommand command)
        {
            command.CurrentUserId = userDto.Id;
            var result = await _mediator.Send(command);
            return result;
        }

        [HttpPut("Unlock")]
        public async Task<ApiResponse> Unlock([FromBody] UnlockSysUserCommand command)
        {
            command.CurrentUserId = userDto.Id;
            var result = await _mediator.Send(command);
            return result;
        }

        [HttpDelete]
        public async Task<ApiResponse> Delete([FromBody] DeleteSysUserCommand command)
        {
            command.CurrentUserId = userDto.Id;
            var result = await _mediator.Send(command);
            return result;
        }

        [HttpPut]
        [Route("ChangePass")]
        public async Task<ApiResponse> ChangePass([FromBody] ChangePasswordCommand command)
        {
            command.CurrentUserId = userDto.Id;
            var result = await _mediator.Send(command);
            return result;
        }

        /// <summary>
        /// Người dùng tự cập nhật hồ sơ cá nhân
        /// </summary>
        [HttpPut("SaveAccount")]
        public async Task<ApiResponse> SaveAccount([FromBody] SaveAccountCommand command)
        {
            command.CurrentUserId = userDto.Id;
            return await _mediator.Send(command);
        }

        /// <summary>
        /// Upload ảnh avatar lên Cloudinary, trả về URL
        /// </summary>
        [HttpPost("UploadAvatar")]
        public async Task<ApiResponse> UploadAvatar(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return new ApiResponse(true, 400, "File không hợp lệ.");

            var allowed = new[] { "image/jpeg", "image/png", "image/webp", "image/gif" };
            if (!allowed.Contains(file.ContentType.ToLower()))
                return new ApiResponse(true, 400, "Chỉ chấp nhận file ảnh (jpg, png, webp, gif).");

            var url = await _fileService.UploadImageAsync(file, "avatars");
            return new ApiResponse(false, 200, "Upload thành công!", url, 1);
        }
    }
}
