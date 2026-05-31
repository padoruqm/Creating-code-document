using Cdg.Dto;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Cdg.API.Controllers
{
    public abstract class CommonController : ControllerBase
    {
        public SysUserDto userDto => (User as MyPrincipal)?.UserDto;
        protected readonly IMediator _mediator;
        public CommonController(IMediator mediator)
        {
            _mediator = mediator ?? throw new ArgumentNullException(nameof(mediator));
            //string keySpire = "";
            //Spire.Pdf.License.LicenseProvider.SetLicenseKey(keySpire);
            //Spire.Pdf.License.LicenseProvider.LoadLicense();
            //Spire.Doc.License.LicenseProvider.SetLicenseKey(keySpire);
            //Spire.Doc.License.LicenseProvider.LoadLicense();
        }
    }
}
