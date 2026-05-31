using Cdg.Core;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;

namespace Cdg.Application.Features.Dashboards
{
    public class GetDashboardQuery : IRequest<ApiResponse>
    {

    }

    public class GetDashboardHandler : IRequestHandler<GetDashboardQuery, ApiResponse>
    {
        private readonly IAiChatSessionRepository _sessionRepository;
        private readonly IAiChatMessageRepository _messageRepository;
        private readonly ISysUserRepository _userRepository;
        private readonly IUnitOfWork _unitOfWork;

        public GetDashboardHandler(
            IAiChatSessionRepository sessionRepository,
            IAiChatMessageRepository messageRepository,
            ISysUserRepository userRepository,
            IUnitOfWork unitOfWork)
        {
            _sessionRepository = sessionRepository ?? throw new ArgumentNullException(nameof(sessionRepository));
            _messageRepository = messageRepository ?? throw new ArgumentNullException(nameof(messageRepository));
            _userRepository    = userRepository    ?? throw new ArgumentNullException(nameof(userRepository));
            _unitOfWork        = unitOfWork        ?? throw new ArgumentNullException(nameof(unitOfWork));
        }

        public async Task<ApiResponse> Handle(GetDashboardQuery request, CancellationToken cancellationToken)
        {
            try
            {
                var today      = DateTime.SpecifyKind(DateTime.UtcNow.Date, DateTimeKind.Utc);
                var from30Days = today.AddDays(-29);

                // Stat cards
                var totalSessions = await _sessionRepository.CountAllAsync();
                var totalFiles    = await _messageRepository.CountAsync(m => m.FileName != null);
                var totalUsers    = await _userRepository.CountAllAsync();
                var todaySessions = await _sessionRepository.CountAsync(s => s.CreatedAt.Date == today);
                var guestSessions = await _sessionRepository.CountAsync(s => s.UserId == null);

                // Sessions per day — last 30 days (filled with zeros for missing days)
                var sessionDays = await _sessionRepository.GetSessionCountsPerDayAsync(from30Days, cancellationToken);
                var sessionDayMap = sessionDays.ToDictionary(x => x.Date, x => x.Count);
                var sessionsPerDay = Enumerable.Range(0, 30)
                    .Select(i => from30Days.AddDays(i))
                    .Select(d => new DailyCountDto
                    {
                        Date  = d.ToString("dd/MM"),
                        Count = sessionDayMap.TryGetValue(d, out var c) ? c : 0,
                    }).ToList();

                // Files per day of week
                var dayNames   = new[] { "CN", "T2", "T3", "T4", "T5", "T6", "T7" };
                var filesByDow = await _sessionRepository.GetFileCountsPerDayOfWeekAsync(cancellationToken);
                var dowMap     = filesByDow.ToDictionary(x => x.DayOfWeek, x => x.Count);
                var filesPerDow = Enumerable.Range(0, 7)
                    .Select(i => new DayOfWeekCountDto
                    {
                        Day   = dayNames[i],
                        Count = dowMap.TryGetValue(i, out var c) ? c : 0,
                    }).ToList();

                // Top 5 users
                var topUserRows = await _sessionRepository.GetTopUsersBySessionCountAsync(5, cancellationToken);
                var topUsers = topUserRows
                    .Select(x => new TopUserDto { Name = x.Name, Count = x.Count })
                    .ToList();

                var dto = new DashboardDto
                {
                    TotalSessions    = totalSessions,
                    TotalFiles       = totalFiles,
                    TotalUsers       = totalUsers,
                    TodaySessions    = todaySessions,
                    SessionsPerDay   = sessionsPerDay,
                    FilesPerDayOfWeek = filesPerDow,
                    GuestSessions    = guestSessions,
                    LoggedInSessions = totalSessions - guestSessions,
                    TopUsers         = topUsers,
                };

                return new ApiResponse(false, 200, "", dto, 1);
            }
            catch (Exception ex)
            {
                await _unitOfWork.LogErrorAsync("GetDashboardHandler", ex);
                return new ApiResponse(true, 101, "Lỗi tải dữ liệu dashboard");
            }
        }
    }
}
