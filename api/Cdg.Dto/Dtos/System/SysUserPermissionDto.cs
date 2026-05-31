using Cdg.Core;
using Cdg.Domain.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Cdg.Dto
{
    public class SysUserPermissionDto : BaseDto
    {
        public Guid? PermissionId { get; set; }
        public Guid? UserId { get; set; }
        public Guid? SiteId { get; set; }
        public string? SitePath { get; set; }
        public SysPermissionDto? Permission { get; set; } = null!;
        public SysUserDto? User { get; set; } = null!;
    }
}
