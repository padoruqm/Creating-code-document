using Cdg.Core;
using MediatR;

namespace Cdg.Application.Features.Systems.SysUsers.Queries
{
    public class GetSysUserTreeSystemQuery : IRequest<ApiResponse> { }

    public class GetSysUserTreeSystemHandler : IRequestHandler<GetSysUserTreeSystemQuery, ApiResponse>
    {
        public Task<ApiResponse> Handle(GetSysUserTreeSystemQuery request, CancellationToken cancellationToken)
        {
            var tree = new[]
            {
                new
                {
                    Key = "all",
                    Title = "Hệ thống AI Generate Document",
                    IsLeaf = false,
                    IsAdmin = (bool?)null,
                    Children = new object[]
                    {
                        new { Key = "admin",  Title = "Người dùng quản trị", IsLeaf = true, IsAdmin = (bool?)true,  Children = Array.Empty<object>() },
                        new { Key = "system", Title = "Người dùng hệ thống", IsLeaf = true, IsAdmin = (bool?)false, Children = Array.Empty<object>() }
                    }
                }
            };
            return Task.FromResult(new ApiResponse(false, 200, string.Empty, tree, 1));
        }
    }
}
