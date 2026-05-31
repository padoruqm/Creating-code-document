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
    public class UpdateSysUserCommand : AddSysUserCommand, IRequest<ApiResponse>
    { }
    public class UpdateUserValidator : AbstractValidator<UpdateSysUserCommand>
    {
        private readonly ISysUserRepository _repository;
        public UpdateUserValidator(ISysUserRepository repository)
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
    public class UpdateUserHandler : IRequestHandler<UpdateSysUserCommand, ApiResponse>
    {
        private readonly ISysUserRepository _repository;
        private readonly ISysUserRoleRepository _roleRepository;
        private readonly IConfiguration _config;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        public UpdateUserHandler(ISysUserRepository repository, ISysUserRoleRepository roleRepository, 
            IConfiguration config, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _roleRepository = roleRepository ?? throw new ArgumentNullException(nameof(roleRepository));
            _config = config ?? throw new ArgumentNullException(nameof(config));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }
        public async Task<ApiResponse> Handle(UpdateSysUserCommand request, CancellationToken cancellationToken)
        {
            try
            {
                HashSet<string> existing = (await _repository.GetListByQuery(null)).Select(u => u.UserName).ToHashSet(StringComparer.OrdinalIgnoreCase)!;
                SysUser entity = _mapper.Map<SysUser>(request); 
                entity.UpdateBy = request.CurrentUserId!.Value; 
                entity.UpdateAt = DateTime.UtcNow;
                //entity.UserName = Generators.UserName(request.UserNameBasedOn, request.UserName, personnel, existing);
                //_ = existing.Add(entity.UserName);
                //entity.HashPassword = Generators.HashPassword(request.PasswordBasedOn, request.NewPassword, _config);
                //_repository.Update(entity);
                //await _unitOfWork.SaveChangesAsync();
                return new ApiResponse(false, 200, "Thao tác thành công!", _mapper.Map<SysUserDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("UpdateUserHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }

}
