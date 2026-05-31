using Cdg.Core;
using Cdg.Domain.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Cdg.Dto
{
    public class SysPermissionFunctionDto : BaseDto
    {
        public Guid? PermissionId { get; set; }
        public Guid? FunctionId { get; set; }
        public Guid? SiteId { get; set; }
        public string? SitePath { get; set; }
        public SysFunctionDto? Function { get; set; } = null!;
        public SysPermissionDto? Permission { get; set; } = null!;
    }
}
