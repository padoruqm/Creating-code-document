using AutoMapper;
using Cdg.Application.Features.Systems.SysUserRoles.Commands;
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
    public class AddSysUserCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? UserName { get; set; }
        public string? HashPassword { get; set; }
        public string? OldPassword { get; set; }
        public string? NewPassword { get; set; }
        public string? ConfirmPassword { get; set; }
        public bool? IsLock { get; set; }
        public bool? IsActive { get; set; }
        public bool? IsAdmin { get; set; }
        public decimal? UserNameBasedOn { get; set; }
        public decimal? PasswordBasedOn { get; set; }
        public List<AddSysUserRoleCommand>? SysUserRoles { get; set; }
    }

    public class AddSysUserValidator : AbstractValidator<AddSysUserCommand>
    {
        private readonly ISysUserRepository _repository;
        public AddSysUserValidator(ISysUserRepository repository)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _ = RuleFor(p => p).CustomAsync(async (p, context, cancellation) =>
            {
                if (await _repository.ExistsAsync(x => x.UserName == p.UserName))
                {
                    context.AddFailure(new ValidationFailure("UserName", "Tài khoản đã tồn tại."));
                }

                if (p.UserNameBasedOn.HasValue && p.UserNameBasedOn.Value == 0)
                {
                    if (string.IsNullOrEmpty(p.UserName))
                    {
                        context.AddFailure(new ValidationFailure("UserName", "Bạn chưa nhập liệu."));
                    }
                }

                if (string.IsNullOrEmpty(p.NewPassword))
                {
                    context.AddFailure(new ValidationFailure("NewPassword", "Bạn chưa nhập liệu."));
                }
                else
                {
                    if (!Regex.IsMatch(p.NewPassword, @"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])[^\s]{8,}$"))
                    {
                        context.AddFailure(new ValidationFailure("NewPassword", "Mật khẩu phải tối thiểu 8 ký tự, không chứa khoảng trắng, gồm chữ hoa, chữ thường, số và ký tự đặc biệt."));
                    }
                    else if (string.IsNullOrEmpty(p.ConfirmPassword))
                    {
                        context.AddFailure(new ValidationFailure("ConfirmPassword", "Bạn chưa nhập liệu."));
                    }
                    else if (p.NewPassword != p.ConfirmPassword)
                    {
                        context.AddFailure(new ValidationFailure("ConfirmPassword", "Mật khẩu xác nhận khác mật khẩu."));
                    }
                }
            });
        }
    }
    public class AddSysUserHandler : IRequestHandler<AddSysUserCommand, ApiResponse>
    {
        private readonly ISysUserRepository _repository;
        private readonly ISysMasterDatumRepository _dataRepository;
        private readonly ISysParamRepository _paramRepository;
        private readonly IConfiguration _config;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public AddSysUserHandler(ISysUserRepository repository, 
             ISysMasterDatumRepository dataRepository, ISysParamRepository paramRepository,
            IConfiguration config, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _dataRepository = dataRepository ?? throw new ArgumentNullException(nameof(dataRepository));
            _paramRepository = paramRepository ?? throw new ArgumentNullException(nameof(paramRepository));
            _config = config ?? throw new ArgumentNullException(nameof(config));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(AddSysUserCommand request, CancellationToken cancellationToken)
        {
            try
            {
                SysUser entity = _mapper.Map<SysUser>(request); 
                entity.Id = Guid.NewGuid(); 
                entity.CreatedBy = request.CurrentUserId!.Value; 
                entity.CreatedAt = DateTime.UtcNow;
               
                string user = string.Empty; string pass = string.Empty;
                
                entity.UserName = user;
                entity.HashPassword = pass;

                _repository.Add(entity);
                await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysUserDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("AddSysUserHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
