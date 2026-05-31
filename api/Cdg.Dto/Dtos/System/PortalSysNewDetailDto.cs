namespace Cdg.Dto
{
    public class PortalSysNewDetailDto
    {
        public SysNewDto? News { get; set; }
        public List<SysNewDto> RelatedNews { get; set; } = new();
    }
}
