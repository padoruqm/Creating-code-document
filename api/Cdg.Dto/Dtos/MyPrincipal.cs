using System;
using System.Security.Claims;

namespace Cdg.Dto
{
    public class MyPrincipal : ClaimsPrincipal
    {
        public SysUserDto UserDto { get; private set; }
        public MyPrincipal(SysUserDto userDto)
        {
            UserDto = userDto;
        }
    }
}
