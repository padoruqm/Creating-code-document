using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Domain.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Cdg.Repository
{
    public interface ISysUserRepository : IAsyncRepository<SysUser>
    {
        SysUser Login(string user, string pass);
    }
    public class SysUserRepository : RepositoryBase<SysUser>, ISysUserRepository
    {
        public SysUserRepository(CdgContext dbContext) : base(dbContext)
        {
        }

        public SysUser Login(string user, string pass)
        {

            SysUser User = _dbContext.SysUsers.Where(u => u.UserName == user && u.HashPassword == pass)
              .Include(u => u.SysUserRoles).ThenInclude(u => u.Role)
              .AsNoTracking().FirstOrDefault()!;
            return User;
        }


    }
}
