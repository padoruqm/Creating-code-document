using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using FluentValidation;
using FluentValidation.Results;
using MediatR;
using Microsoft.Extensions.Configuration;
using System.Text.RegularExpressions;

namespace Cdg.Application.Features.Systems.SysUsers.Commands
{
    public class SaveSysUserCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? UserName { get; set; }
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Address { get; set; }
        public bool? IsLock { get; set; }
        public bool? IsActive { get; set; }
        public bool? IsAdmin { get; set; }
        public bool? IsPortal { get; set; }
        public decimal? PasswordBasedOn { get; set; }
        public string? NewPassword { get; set; }
        public string? ConfirmPassword { get; set; }
    }

    public class SaveSysUserValidator : AbstractValidator<SaveSysUserCommand>
    {
        private readonly ISysUserRepository _repository;
        public SaveSysUserValidator(ISysUserRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).CustomAsync(async (p, context, cancellation) =>
            {
                bool isNew = p.Id == null || p.Id == Guid.Empty;

                if (string.IsNullOrWhiteSpace(p.UserName))
                {
                    context.AddFailure(new ValidationFailure("UserName", "Bạn chưa nhập tài khoản."));
                }
                else if (isNew && await _repository.ExistsAsync(x => x.UserName == p.UserName))
                {
                    context.AddFailure(new ValidationFailure("UserName", "Tài khoản đã tồn tại."));
                }

                if (p.PasswordBasedOn.HasValue && p.PasswordBasedOn.Value == 0)
                {
                    if (string.IsNullOrEmpty(p.NewPassword))
                    {
                        context.AddFailure(new ValidationFailure("NewPassword", "Bạn chưa nhập mật khẩu."));
                    }
                    else if (!Regex.IsMatch(p.NewPassword, @"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])[^\s]{8,}$"))
                    {
                        context.AddFailure(new ValidationFailure("NewPassword", "Mật khẩu phải tối thiểu 8 ký tự, không chứa khoảng trắng, gồm chữ hoa, chữ thường, số và ký tự đặc biệt."));
                    }
                    else if (string.IsNullOrEmpty(p.ConfirmPassword))
                    {
                        context.AddFailure(new ValidationFailure("ConfirmPassword", "Bạn chưa nhập xác nhận mật khẩu."));
                    }
                    else if (p.NewPassword != p.ConfirmPassword)
                    {
                        context.AddFailure(new ValidationFailure("ConfirmPassword", "Mật khẩu xác nhận không khớp."));
                    }
                }
            });
        }
    }

    public class SaveSysUserHandler : IRequestHandler<SaveSysUserCommand, ApiResponse>
    {
        private readonly ISysUserRepository _repository;
        private readonly IConfiguration _config;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public SaveSysUserHandler(ISysUserRepository repository, IConfiguration config,
            IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _config = config ?? throw new ArgumentNullException(nameof(config));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(SaveSysUserCommand request, CancellationToken cancellationToken)
        {
            try
            {
                bool isNew = request.Id == null || request.Id == Guid.Empty;
                SysUser entity;

                if (isNew)
                {
                    entity = new SysUser
                    {
                        Id = Guid.NewGuid(),
                        CreatedBy = request.CurrentUserId!.Value,
                        CreatedAt = DateTime.UtcNow,
                        IsActive = request.IsActive ?? true,
                    };
                }
                else
                {
                    entity = await _repository.GetByIdAsync(request.Id);
                    if (entity == null)
                        return new ApiResponse(true, 101, "Không tìm thấy tài khoản.");
                    entity.UpdateBy = request.CurrentUserId!.Value;
                    entity.UpdateAt = DateTime.UtcNow;
                }

                entity.UserName = request.UserName!;
                entity.FullName = request.FullName;
                entity.Email = request.Email;
                entity.PhoneNumber = request.PhoneNumber;
                entity.Address = request.Address;
                entity.IsAdmin = request.IsAdmin ?? false;
                //entity.IsLock = request.IsLock ?? false;
                if (request.IsLock.HasValue) entity.IsLock = request.IsLock.Value;
                if (request.IsActive.HasValue) entity.IsActive = request.IsActive.Value;

                // Set password
                string hashPassword = ResolvePassword(request);
                if (!string.IsNullOrEmpty(hashPassword))
                    entity.HashPassword = hashPassword;
                else if (isNew)
                    entity.HashPassword = GenerationJwtToken.CalculateMD5Hash("Abc@#123");

                if (isNew) _repository.Add(entity);
                else _repository.Update(entity);

                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysUserDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveSysUserHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }

        private string ResolvePassword(SaveSysUserCommand request)
        {
            if (request.PasswordBasedOn == 0 && !string.IsNullOrEmpty(request.NewPassword))
            {
                // Custom password: FE sent AES-encrypted; decrypt then MD5
                string plain = GenerationJwtToken.DecryptAES(request.NewPassword, _config);
                return GenerationJwtToken.CalculateMD5Hash(plain);
            }
            if (request.PasswordBasedOn == 2 || request.Id == null || request.Id == Guid.Empty)
            {
                // Default password
                return GenerationJwtToken.CalculateMD5Hash("Abc@#123");
            }
            // PasswordBasedOn == 1 → random (generate server-side, but we just keep existing for updates)
            return string.Empty;
        }
    }
}
