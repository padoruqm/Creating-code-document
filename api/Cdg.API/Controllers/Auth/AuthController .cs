using Cdg.Application.Features.Systems.SysUsers.Auths;
using Cdg.Core;
using MediatR;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    [Route("api/auth")]
    [ApiController]
    public class AuthController : CommonController
    {
        public AuthController(IMediator mediator) : base(mediator)
        {
        }
        [HttpPost]
        [Route("Login")]
        public async Task<ApiResponse> Login([FromBody] LoginCommand command)
        {
            var result = await _mediator.Send(command);
            return result;
        }

        [HttpPost]
        [Route("Register")]
        public async Task<ApiResponse> Register([FromBody] RegisterCommand command)
        {
            var result = await _mediator.Send(command);
            return result;
        }

        [HttpPost]
        [Route("GetToken")]
        public async Task<ApiResponse> GetToken([FromBody] GetTokenCommand command)
        {
            var result = await _mediator.Send(command);
            return result;
        }

        [HttpPost]
        [Route("ForgotPassword")]
        public async Task<ApiResponse> ForgotPassword([FromBody] ForgotPasswordCommand command)
        {
            var result = await _mediator.Send(command);
            return result;
        }

        [HttpPost]
        [Route("VerifyForgotPasswordOtp")]
        public async Task<ApiResponse> VerifyForgotPasswordOtp([FromBody] VerifyForgotPasswordOtpCommand command)
        {
            var result = await _mediator.Send(command);
            return result;
        }

        [HttpPost]
        [Route("ResetPasswordByOtp")]
        public async Task<ApiResponse> ResetPasswordByOtp([FromBody] ResetPasswordByOtpCommand command)
        {
            var result = await _mediator.Send(command);
            return result;
        }

    }

}
