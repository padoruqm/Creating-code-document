using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Repository;
using MediatR;
using Microsoft.Extensions.Configuration;

namespace Cdg.Application.Features.Systems.SysUsers.Auths
{
    public class ChangePasswordCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? OldHashPassword { get; set; }
        public string? NewHashPassword { get; set; }
        public string? ConfirmHashPassword { get; set; }
    }
    public class ChangePasswordHandler : IRequestHandler<ChangePasswordCommand, ApiResponse>
    {
        private readonly ISysUserRepository _repository;
        private readonly ISysUserRoleRepository _userRoleRepository;
        private readonly IMapper _mapper; 
        private readonly IConfiguration _config;
        private readonly IUnitOfWork _unitOfWork;
        public ChangePasswordHandler(
            ISysUserRepository repository, ISysUserRoleRepository userRoleRepository,
            IConfiguration config, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _userRoleRepository = userRoleRepository ?? throw new ArgumentNullException(nameof(userRoleRepository));
            _config = config ?? throw new ArgumentNullException(nameof(config));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(ChangePasswordCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysUser user = await _repository.GetByIdAsync(request.CurrentUserId);

                string pass = GenerationJwtToken.DecryptAES(request.OldHashPassword!, _config);
                request.OldHashPassword = GenerationJwtToken.CalculateMD5Hash(pass);
                if (user.HashPassword != request.OldHashPassword)
                {
                    return new ApiResponse(true, 101, "Mật khẩu không đúng.");
                }
                if (request.NewHashPassword != request.ConfirmHashPassword)
                {
                    return new ApiResponse(true, 101, "Mật khẩu mới không đúng.");
                }

                string passNew = GenerationJwtToken.DecryptAES(request.NewHashPassword!, _config);
                request.NewHashPassword = GenerationJwtToken.CalculateMD5Hash(passNew);
                user.HashPassword = request.NewHashPassword;

                _repository.Update(user);
                await _unitOfWork.SaveChangesAsync();

                return new ApiResponse(false, 200, "Thao tác thành công.");
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("ChangePasswordHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
