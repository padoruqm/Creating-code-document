using AutoMapper;
using Cdg.Application.Features.Ais.AiChat.Commands;
using Cdg.Application.Features.Reports.Commands;
using Cdg.Application.Features.Systems.SysFunctions.Commands;
using Cdg.Application.Features.Systems.SysFeedbacks.Commands;
using Cdg.Application.Features.Systems.SysMasterDatas.Commands;
using Cdg.Application.Features.Systems.SysMenus.Commands;
using Cdg.Application.Features.Systems.SysOperations.Commands;
using Cdg.Application.Features.Systems.SysParams.Commands;
using Cdg.Application.Features.Systems.SysPermissions.Commands;
using Cdg.Application.Features.Systems.SysRoles.Commands;
using Cdg.Application.Features.Systems.SysContacts.Commands;
using Cdg.Application.Features.Systems.SysNews.Commands;
using Cdg.Application.Features.Systems.SysUsers.Commands;
using Cdg.Domain.Models;
using Cdg.Dto;

namespace Cdg.Application.Mappings
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            #region Ai Chat
            CreateMap<AiChatSession, AiChatSessionDto>().ReverseMap();
            CreateMap<AiChatSession, AddAiChatSessionCommand>().ReverseMap();
            CreateMap<AiChatSession, UpdateAiChatSessionCommand>().ReverseMap();

            CreateMap<AiChatMessage, AiChatMessageDto>().ReverseMap();
            #endregion

            #region Report
            CreateMap<Report, ReportDto>().ReverseMap();
            CreateMap<Report, AddReportCommand>()
                .ReverseMap()
                .ForMember(dest => dest.ReportDetails, opt => opt.Ignore());
            CreateMap<Report, UpdateReportCommand>()
                .ReverseMap()
                .ForMember(dest => dest.ReportDetails, opt => opt.Ignore());
            CreateMap<ReportDetail, ReportDetailDto>().ReverseMap();
            #endregion

            #region System
            CreateMap<SysContact, SysContactDto>().ReverseMap();
            CreateMap<SysContact, AddSysContactCommand>().ReverseMap();

            CreateMap<SysFeedback, SysFeedbackDto>().ReverseMap();
            CreateMap<SysFeedback, AddSysFeedbackCommand>().ReverseMap();
            CreateMap<SysFeedback, UpdateSysFeedbackCommand>().ReverseMap();

            CreateMap<SysNew, SysNewDto>().ReverseMap();
            CreateMap<SysNew, AddSysNewCommand>().ReverseMap();
            CreateMap<SysNew, UpdateSysNewCommand>().ReverseMap();

            CreateMap<ActionLog, ActionLogDto>().ReverseMap();
            CreateMap<ErrorLog, ErrorLogDto>().ReverseMap();

            //CreateMap<SysFile, SysFileDto>().ReverseMap();
            //CreateMap<SysItemFile, SysItemFileDto>().ReverseMap();

            CreateMap<SysFunction, SysFunctionDto>().ReverseMap();
            CreateMap<SysFunction, AddSysFunctionCommand>().ReverseMap();
            CreateMap<SysFunction, UpdateSysFunctionCommand>().ReverseMap();

            CreateMap<SysFunctionOperation, SysFunctionOperationDto>().ReverseMap();

            CreateMap<SysMasterDatum, SysMasterDataDto>().ReverseMap();
            CreateMap<SysMasterDatum, AddSysMasterDataCommand>().ReverseMap();
            CreateMap<SysMasterDatum, UpdateSysMasterDataCommand>().ReverseMap();

            CreateMap<SysMenu, SysMenuDto>().ReverseMap();
            CreateMap<SysMenu, AddSysMenuCommand>().ReverseMap();
            CreateMap<SysMenu, UpdateSysMenuCommand>().ReverseMap();

            CreateMap<Notifycation, NotifycationDto>().ReverseMap();

            CreateMap<SysOperation, SysOperationDto>().ReverseMap();
            CreateMap<SysOperation, AddSysOperationCommand>().ReverseMap();
            CreateMap<SysOperation, UpdateSysOperationCommand>().ReverseMap();

            CreateMap<SysParam, SysParamDto>().ReverseMap();
            CreateMap<SysParam, AddSysParamCommand>().ReverseMap();
            CreateMap<SysParam, UpdateSysParamCommand>().ReverseMap();

            CreateMap<SysPermission, SysPermissionDto>().ReverseMap();
            CreateMap<SysPermission, AddSysPermissionCommand>().ReverseMap();
            CreateMap<SysPermission, UpdateSysPermissionCommand>().ReverseMap();

            CreateMap<SysPermissionFunction, SysPermissionFunctionDto>().ReverseMap();

            CreateMap<SysRole, SysRoleDto>().ReverseMap();
            CreateMap<SysRole, AddSysRoleCommand>().ReverseMap();
            CreateMap<SysRole, UpdateSysRoleCommand>().ReverseMap();

            CreateMap<SysRoleMenu, SysRoleMenuDto>().ReverseMap();

            //CreateMap<SysTemplate, SysTemplateDto>().ReverseMap();

            CreateMap<SysUser, SysUserDto>().ReverseMap();
            CreateMap<SysUser, AddSysUserCommand>().ReverseMap();
            CreateMap<SysUser, UpdateSysUserCommand>().ReverseMap();

            CreateMap<SysUserPermission, SysUserPermissionDto>().ReverseMap();

            CreateMap<SysUserRole, SysUserRoleDto>().ReverseMap();
            #endregion

        }
    }
}
