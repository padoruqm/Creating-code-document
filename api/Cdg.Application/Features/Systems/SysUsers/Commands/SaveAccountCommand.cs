using AutoMapper;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUsers.Commands
{
    public class SaveAccountCommand : BaseCommand, IRequest<ApiResponse>
    {
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? PhoneNumber { get; set; }
        public string? Address { get; set; }
        public DateTime? Birthday { get; set; }
        public bool? SexId { get; set; }
        public string? AvatarUrl { get; set; }
    }

    public class SaveAccountHandler : IRequestHandler<SaveAccountCommand, ApiResponse>
    {
        private readonly ISysUserRepository _repository;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;

        public SaveAccountHandler(ISysUserRepository repository, IMapper mapper, IUnitOfWork unitOfWork)
        {
            _repository = repository ?? throw new ArgumentNullException(nameof(repository));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(SaveAccountCommand request, CancellationToken cancellationToken)
        {
            try
            {
                if (request.CurrentUserId == null || request.CurrentUserId == Guid.Empty)
                    return new ApiResponse(true, 401, "Không xác định được người dùng.");

                var entity = await _repository.GetByIdAsync(request.CurrentUserId.Value);
                if (entity == null)
                    return new ApiResponse(true, 404, "Không tìm thấy tài khoản.");

                entity.FullName = request.FullName;
                entity.Email = request.Email;
                entity.PhoneNumber = request.PhoneNumber;
                entity.Address = request.Address;
                entity.Birthday = request.Birthday;
                entity.SexId = request.SexId;
                if (!string.IsNullOrEmpty(request.AvatarUrl))
                    entity.AvatarUrl = request.AvatarUrl;
                entity.UpdateBy = request.CurrentUserId.Value;
                entity.UpdateAt = DateTime.UtcNow;

                _repository.Update(entity);
                await _unitOfWork.SaveChangesAsync();

                return new ApiResponse(false, 200, "Cập nhật hồ sơ thành công!", _mapper.Map<SysUserDto>(entity), 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("SaveAccountHandler", ex);
                return new ApiResponse(true, 101, "Lỗi cập nhật dữ liệu.");
            }
        }
    }
}
