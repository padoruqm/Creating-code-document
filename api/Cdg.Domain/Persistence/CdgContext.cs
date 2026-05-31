using System;
using System.Collections.Generic;
using Cdg.Domain.Models;
using Microsoft.EntityFrameworkCore;

namespace Cdg.Domain.Persistence;

public partial class CdgContext : DbContext
{
    public CdgContext()
    {
    }

    public CdgContext(DbContextOptions<CdgContext> options)
        : base(options)
    {
    }

    public virtual DbSet<ActionLog> ActionLogs { get; set; }

    public virtual DbSet<AiChatMessage> AiChatMessages { get; set; }

    public virtual DbSet<AiChatSession> AiChatSessions { get; set; }

    public virtual DbSet<AiDataset> AiDatasets { get; set; }

    public virtual DbSet<AiDatasetItem> AiDatasetItems { get; set; }

    public virtual DbSet<AiDatasetItemViDoc> AiDatasetItemViDocs { get; set; }

    public virtual DbSet<AiDatasetUnlabeled> AiDatasetUnlabeleds { get; set; }

    public virtual DbSet<ErrorLog> ErrorLogs { get; set; }

    public virtual DbSet<Notifycation> Notifycations { get; set; }

    public virtual DbSet<Report> Reports { get; set; }

    public virtual DbSet<ReportDetail> ReportDetails { get; set; }

    public virtual DbSet<SysContact> SysContacts { get; set; }

    public virtual DbSet<SysFeedback> SysFeedbacks { get; set; }

    public virtual DbSet<SysFunction> SysFunctions { get; set; }

    public virtual DbSet<SysFunctionOperation> SysFunctionOperations { get; set; }

    public virtual DbSet<SysMasterDatum> SysMasterData { get; set; }

    public virtual DbSet<SysMenu> SysMenus { get; set; }

    public virtual DbSet<SysNew> SysNews { get; set; }

    public virtual DbSet<SysOperation> SysOperations { get; set; }

    public virtual DbSet<SysOtpCode> SysOtpCodes { get; set; }

    public virtual DbSet<SysParam> SysParams { get; set; }

    public virtual DbSet<SysPermission> SysPermissions { get; set; }

    public virtual DbSet<SysPermissionFunction> SysPermissionFunctions { get; set; }

    public virtual DbSet<SysRole> SysRoles { get; set; }

    public virtual DbSet<SysRoleMenu> SysRoleMenus { get; set; }

    public virtual DbSet<SysUser> SysUsers { get; set; }

    public virtual DbSet<SysUserPermission> SysUserPermissions { get; set; }

    public virtual DbSet<SysUserRole> SysUserRoles { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        => optionsBuilder.UseNpgsql("Name=ConnectionStrings:DefaultConnection");

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder
            .HasPostgresEnum("auth", "aal_level", new[] { "aal1", "aal2", "aal3" })
            .HasPostgresEnum("auth", "code_challenge_method", new[] { "s256", "plain" })
            .HasPostgresEnum("auth", "factor_status", new[] { "unverified", "verified" })
            .HasPostgresEnum("auth", "factor_type", new[] { "totp", "webauthn", "phone" })
            .HasPostgresEnum("auth", "oauth_authorization_status", new[] { "pending", "approved", "denied", "expired" })
            .HasPostgresEnum("auth", "oauth_client_type", new[] { "public", "confidential" })
            .HasPostgresEnum("auth", "oauth_registration_type", new[] { "dynamic", "manual" })
            .HasPostgresEnum("auth", "oauth_response_type", new[] { "code" })
            .HasPostgresEnum("auth", "one_time_token_type", new[] { "confirmation_token", "reauthentication_token", "recovery_token", "email_change_token_new", "email_change_token_current", "phone_change_token" })
            .HasPostgresEnum("realtime", "action", new[] { "INSERT", "UPDATE", "DELETE", "TRUNCATE", "ERROR" })
            .HasPostgresEnum("realtime", "equality_op", new[] { "eq", "neq", "lt", "lte", "gt", "gte", "in" })
            .HasPostgresEnum("storage", "buckettype", new[] { "STANDARD", "ANALYTICS", "VECTOR" })
            .HasPostgresExtension("extensions", "pg_stat_statements")
            .HasPostgresExtension("extensions", "pgcrypto")
            .HasPostgresExtension("extensions", "uuid-ossp")
            .HasPostgresExtension("unaccent")
            .HasPostgresExtension("vault", "supabase_vault");

        modelBuilder.Entity<ActionLog>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("ActionLog_pkey");

            entity.ToTable("ActionLog");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Action).HasMaxLength(250);
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.UpdateAt).HasPrecision(6);
            entity.Property(e => e.UserName).HasMaxLength(250);

            entity.HasOne(d => d.User).WithMany(p => p.ActionLogs)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_ActionLog_User");
        });

        modelBuilder.Entity<AiChatMessage>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("AiChatMessage_pkey");

            entity.ToTable("AiChatMessage");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.FileName).HasMaxLength(255);
            entity.Property(e => e.FilePath).HasMaxLength(500);
            entity.Property(e => e.Role).HasMaxLength(10);

            entity.HasOne(d => d.Session).WithMany(p => p.AiChatMessages)
                .HasForeignKey(d => d.SessionId)
                .HasConstraintName("FK_AiChatMessage_Session");
        });

        modelBuilder.Entity<AiChatSession>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("AiChatSession_pkey");

            entity.ToTable("AiChatSession");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.Title)
                .HasMaxLength(255)
                .HasDefaultValueSql("'New Chat'::character varying");
            entity.Property(e => e.UpdateAt).HasPrecision(6);
        });

        modelBuilder.Entity<AiDataset>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("AiDataset_pkey1");

            entity.ToTable("AiDataset");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("timestamp without time zone");
            entity.Property(e => e.Name).HasMaxLength(255);
            entity.Property(e => e.ProgrammingLanguage).HasMaxLength(100);
            entity.Property(e => e.Status)
                .HasMaxLength(50)
                .HasDefaultValueSql("'Collecting'::character varying");
            entity.Property(e => e.TotalElements).HasDefaultValue(0);
        });

        modelBuilder.Entity<AiDatasetItem>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("AiDatasetItem_pkey1");

            entity.ToTable("AiDatasetItem");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.AstSchema).HasColumnType("jsonb");
            entity.Property(e => e.CodeElementType).HasMaxLength(100);
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("timestamp without time zone");
            entity.Property(e => e.IsVerified).HasDefaultValue(false);
            entity.Property(e => e.SourceUrl).HasMaxLength(2048);

            entity.HasOne(d => d.Dataset).WithMany(p => p.AiDatasetItems)
                .HasForeignKey(d => d.DatasetId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("AiDatasetItem_DatasetId_fkey1");
        });

        modelBuilder.Entity<AiDatasetItemViDoc>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("AiDatasetItemViDocs_pkey");

            entity.HasIndex(e => e.OriginalItemId, "AiDatasetItemViDocs_OriginalItemId_key").IsUnique();

            entity.Property(e => e.Id).HasDefaultValueSql("gen_random_uuid()");
            entity.Property(e => e.AstSchemaVi).HasColumnType("jsonb");
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("timestamp without time zone");
            entity.Property(e => e.GeneratedBy).HasMaxLength(200);
            entity.Property(e => e.ReviewStatus)
                .HasMaxLength(50)
                .HasDefaultValueSql("'Pending'::character varying");

            entity.HasOne(d => d.OriginalItem).WithOne(p => p.AiDatasetItemViDoc)
                .HasForeignKey<AiDatasetItemViDoc>(d => d.OriginalItemId)
                .HasConstraintName("AiDatasetItemViDocs_OriginalItemId_fkey");
        });

        modelBuilder.Entity<AiDatasetUnlabeled>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("AiDatasetUnlabeled_pkey");

            entity.ToTable("AiDatasetUnlabeled");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.AstSchema).HasColumnType("jsonb");
            entity.Property(e => e.CodeElementType).HasMaxLength(100);
            entity.Property(e => e.CreatedAt)
                .HasDefaultValueSql("CURRENT_TIMESTAMP")
                .HasColumnType("timestamp without time zone");
            entity.Property(e => e.Reason)
                .HasMaxLength(255)
                .HasDefaultValueSql("'Missing Docstring'::character varying");
            entity.Property(e => e.SourceUrl).HasMaxLength(2048);

            entity.HasOne(d => d.Dataset).WithMany(p => p.AiDatasetUnlabeleds)
                .HasForeignKey(d => d.DatasetId)
                .OnDelete(DeleteBehavior.Cascade)
                .HasConstraintName("AiDatasetUnlabeled_DatasetId_fkey");
        });

        modelBuilder.Entity<ErrorLog>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("ErrorLog_pkey");

            entity.ToTable("ErrorLog");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Action).HasMaxLength(250);
            entity.Property(e => e.CreatedAt).HasPrecision(6);
        });

        modelBuilder.Entity<Notifycation>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("Notifycation_pkey");

            entity.ToTable("Notifycation");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.IsRead).HasDefaultValue(false);
            entity.Property(e => e.Module).HasMaxLength(250);
            entity.Property(e => e.Path).HasMaxLength(500);
            entity.Property(e => e.Title).HasMaxLength(500);
            entity.Property(e => e.UpdateAt).HasPrecision(6);

            entity.HasOne(d => d.User).WithMany(p => p.NotifycationUsers)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_Notifycation_User");

            entity.HasOne(d => d.UserRoot).WithMany(p => p.NotifycationUserRoots)
                .HasForeignKey(d => d.UserRootId)
                .HasConstraintName("FK_Notifycation_UserRoot");

            entity.HasOne(d => d.UserSend).WithMany(p => p.NotifycationUserSends)
                .HasForeignKey(d => d.UserSendId)
                .HasConstraintName("FK_Notifycation_UserSend");
        });

        modelBuilder.Entity<Report>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("Report_pkey");

            entity.ToTable("Report");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Code).HasMaxLength(50);
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.Name).HasMaxLength(255);
            entity.Property(e => e.Note).HasMaxLength(2000);
            entity.Property(e => e.SubmittedAt).HasPrecision(6);
            entity.Property(e => e.UpdateAt).HasPrecision(6);
        });

        modelBuilder.Entity<ReportDetail>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("ReportDetail_pkey");

            entity.ToTable("ReportDetail");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Indicator).HasMaxLength(100);
            entity.Property(e => e.IndicatorName).HasMaxLength(255);
            entity.Property(e => e.Note).HasMaxLength(500);
            entity.Property(e => e.OrderIndex).HasDefaultValueSql("0");
            entity.Property(e => e.Unit).HasMaxLength(50);
            entity.Property(e => e.Value).HasDefaultValueSql("0");

            entity.HasOne(d => d.Report).WithMany(p => p.ReportDetails)
                .HasForeignKey(d => d.ReportId)
                .HasConstraintName("FK_ReportDetail_Report");
        });

        modelBuilder.Entity<SysContact>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysContact_pkey");

            entity.ToTable("SysContact");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Content).HasMaxLength(2000);
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.Email).HasMaxLength(255);
            entity.Property(e => e.FullName).HasMaxLength(255);
            entity.Property(e => e.PhoneNumber).HasMaxLength(255);
        });

        modelBuilder.Entity<SysFeedback>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysFeedback_pkey");

            entity.ToTable("SysFeedback");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Content).HasMaxLength(2000);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(6)
                .HasDefaultValueSql("now()");
            entity.Property(e => e.DisplayOrder).HasDefaultValueSql("0");
            entity.Property(e => e.Email).HasMaxLength(255);
            entity.Property(e => e.FullName).HasMaxLength(255);
            entity.Property(e => e.IsAnonymous).HasDefaultValue(false);
            entity.Property(e => e.IsRecommend).HasDefaultValue(true);
            entity.Property(e => e.IsShowPortal).HasDefaultValue(false);
            entity.Property(e => e.PhoneNumber).HasMaxLength(50);
            entity.Property(e => e.Star).HasDefaultValueSql("5");
            entity.Property(e => e.Title).HasMaxLength(255);
            entity.Property(e => e.UpdateAt).HasPrecision(6);

            entity.HasOne(d => d.Status).WithMany(p => p.SysFeedbackStatuses)
                .HasForeignKey(d => d.StatusId)
                .HasConstraintName("FK_SysFeedback_Status");

            entity.HasOne(d => d.TargetType).WithMany(p => p.SysFeedbackTargetTypes)
                .HasForeignKey(d => d.TargetTypeId)
                .HasConstraintName("FK_SysFeedback_TargetType");

            entity.HasOne(d => d.Type).WithMany(p => p.SysFeedbackTypes)
                .HasForeignKey(d => d.TypeId)
                .HasConstraintName("FK_SysFeedback_Type");

            entity.HasOne(d => d.User).WithMany(p => p.SysFeedbacks)
                .HasForeignKey(d => d.UserId)
                .HasConstraintName("FK_SysFeedback_User");
        });

        modelBuilder.Entity<SysFunction>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysFunction_pkey");

            entity.ToTable("SysFunction");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Code).HasMaxLength(125);
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.Description).HasMaxLength(500);
            entity.Property(e => e.Name).HasMaxLength(250);
            entity.Property(e => e.UpdateAt).HasPrecision(6);
        });

        modelBuilder.Entity<SysFunctionOperation>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysFunctionOperation_pkey");

            entity.ToTable("SysFunctionOperation");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasPrecision(6);

            entity.HasOne(d => d.Function).WithMany(p => p.SysFunctionOperations)
                .HasForeignKey(d => d.FunctionId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SysFunctionOperation_Function");

            entity.HasOne(d => d.Operation).WithMany(p => p.SysFunctionOperations)
                .HasForeignKey(d => d.OperationId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SysFunctionOperation_Operation");
        });

        modelBuilder.Entity<SysMasterDatum>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysMasterData_pkey");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Code).HasMaxLength(125);
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.Description).HasMaxLength(1000);
            entity.Property(e => e.Name).HasMaxLength(1000);
            entity.Property(e => e.Type).HasMaxLength(125);
            entity.Property(e => e.Value).HasMaxLength(125);

            entity.HasOne(d => d.Main).WithMany(p => p.InverseMain)
                .HasForeignKey(d => d.MainId)
                .HasConstraintName("FK_SysMasterData_MainId");

            entity.HasOne(d => d.Parent).WithMany(p => p.InverseParent)
                .HasForeignKey(d => d.ParentId)
                .HasConstraintName("FK_SysMasterData_ParentId");
        });

        modelBuilder.Entity<SysMenu>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysMenu_pkey");

            entity.ToTable("SysMenu");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Api).HasMaxLength(250);
            entity.Property(e => e.Code).HasMaxLength(125);
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.Description).HasMaxLength(500);
            entity.Property(e => e.Icon).HasMaxLength(250);
            entity.Property(e => e.Name).HasMaxLength(250);
            entity.Property(e => e.Route).HasMaxLength(250);
            entity.Property(e => e.Target).HasMaxLength(20);
            entity.Property(e => e.UpdateAt).HasPrecision(6);

            entity.HasOne(d => d.Parent).WithMany(p => p.InverseParent)
                .HasForeignKey(d => d.ParentId)
                .HasConstraintName("FK_SysMenu_Menu");
        });

        modelBuilder.Entity<SysNew>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysNew_pkey");

            entity.ToTable("SysNew");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.ActiveAt).HasPrecision(6);
            entity.Property(e => e.Author).HasMaxLength(255);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(6)
                .HasDefaultValueSql("now()");
            entity.Property(e => e.IsCensor).HasDefaultValue(false);
            entity.Property(e => e.IsCheck).HasDefaultValue(false);
            entity.Property(e => e.IsShow).HasDefaultValue(false);
            entity.Property(e => e.IsTypical).HasDefaultValue(false);
            entity.Property(e => e.UpdateAt).HasPrecision(6);
            entity.Property(e => e.View).HasDefaultValue(0);

            entity.HasOne(d => d.MasterData).WithMany(p => p.SysNews)
                .HasForeignKey(d => d.MasterDataId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SysNew_MasterDataId");
        });

        modelBuilder.Entity<SysOperation>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysOperation_pkey");

            entity.ToTable("SysOperation");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Api).HasMaxLength(250);
            entity.Property(e => e.Code).HasMaxLength(125);
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.Description).HasMaxLength(500);
            entity.Property(e => e.Method).HasMaxLength(10);
            entity.Property(e => e.Name).HasMaxLength(250);
            entity.Property(e => e.UpdateAt).HasPrecision(6);
        });

        modelBuilder.Entity<SysOtpCode>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysOtpCode_pkey");

            entity.ToTable("SysOtpCode");

            entity.HasIndex(e => e.ExpiredAt, "IX_SysOtpCode_ExpiredAt");

            entity.HasIndex(e => e.UserId, "IX_SysOtpCode_UserId");

            entity.HasIndex(e => new { e.UserId, e.Purpose }, "UX_SysOtpCode_UserId_Purpose_Active")
                .IsUnique()
                .HasFilter("((\"UsedAt\" IS NULL) AND (\"InvalidatedAt\" IS NULL))");

            entity.Property(e => e.Id).HasDefaultValueSql("gen_random_uuid()");
            entity.Property(e => e.AttemptCount).HasDefaultValue(0);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(6)
                .HasDefaultValueSql("now()");
            entity.Property(e => e.Email).HasMaxLength(250);
            entity.Property(e => e.ExpiredAt).HasPrecision(6);
            entity.Property(e => e.InvalidatedAt).HasPrecision(6);
            entity.Property(e => e.OtpHash).HasMaxLength(255);
            entity.Property(e => e.Purpose)
                .HasMaxLength(50)
                .HasDefaultValueSql("'FORGOT_PASSWORD'::character varying");
            entity.Property(e => e.UsedAt).HasPrecision(6);

            entity.HasOne(d => d.User).WithMany(p => p.SysOtpCodes)
                .HasForeignKey(d => d.UserId)
                .HasConstraintName("FK_SysOtpCode_SysUser");
        });

        modelBuilder.Entity<SysParam>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysParam_pkey");

            entity.ToTable("SysParam");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Code).HasMaxLength(125);
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.Description).HasMaxLength(1000);
            entity.Property(e => e.Name).HasMaxLength(1000);
            entity.Property(e => e.UpdateAt).HasPrecision(6);
            entity.Property(e => e.Value).HasMaxLength(5000);
        });

        modelBuilder.Entity<SysPermission>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysPermission_pkey");

            entity.ToTable("SysPermission");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Code).HasMaxLength(125);
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.Description).HasMaxLength(500);
            entity.Property(e => e.Name).HasMaxLength(250);
            entity.Property(e => e.UpdateAt).HasPrecision(6);
        });

        modelBuilder.Entity<SysPermissionFunction>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysPermissionFunction_pkey");

            entity.ToTable("SysPermissionFunction");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasPrecision(6);

            entity.HasOne(d => d.Function).WithMany(p => p.SysPermissionFunctions)
                .HasForeignKey(d => d.FunctionId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SysPermissionFunction_Function");

            entity.HasOne(d => d.Permission).WithMany(p => p.SysPermissionFunctions)
                .HasForeignKey(d => d.PermissionId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SysPermissionFunction_Permission");
        });

        modelBuilder.Entity<SysRole>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysRole_pkey");

            entity.ToTable("SysRole");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Code).HasMaxLength(125);
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.Description).HasMaxLength(500);
            entity.Property(e => e.Name).HasMaxLength(250);
            entity.Property(e => e.UpdateAt).HasPrecision(6);
        });

        modelBuilder.Entity<SysRoleMenu>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysRoleMenu_pkey");

            entity.ToTable("SysRoleMenu");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.Method).HasMaxLength(250);

            entity.HasOne(d => d.Menu).WithMany(p => p.SysRoleMenus)
                .HasForeignKey(d => d.MenuId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SysRoleMenu_Menu");

            entity.HasOne(d => d.Role).WithMany(p => p.SysRoleMenus)
                .HasForeignKey(d => d.RoleId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SysRoleMenu_Role");
        });

        modelBuilder.Entity<SysUser>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysUser_pkey");

            entity.ToTable("SysUser");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.Birthday).HasPrecision(6);
            entity.Property(e => e.CreatedAt).HasPrecision(6);
            entity.Property(e => e.Email).HasMaxLength(250);
            entity.Property(e => e.FullName).HasMaxLength(250);
            entity.Property(e => e.HashPassword).HasMaxLength(250);
            entity.Property(e => e.PhoneNumber).HasMaxLength(50);
            entity.Property(e => e.UpdateAt).HasPrecision(6);
            entity.Property(e => e.UserName).HasMaxLength(250);
        });

        modelBuilder.Entity<SysUserPermission>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysUserPermission_pkey");

            entity.ToTable("SysUserPermission");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasPrecision(6);

            entity.HasOne(d => d.Permission).WithMany(p => p.SysUserPermissions)
                .HasForeignKey(d => d.PermissionId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SysPermissionUser_PermissionId");

            entity.HasOne(d => d.User).WithMany(p => p.SysUserPermissions)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SysPermissionUser_UserId");
        });

        modelBuilder.Entity<SysUserRole>(entity =>
        {
            entity.HasKey(e => e.Id).HasName("SysUserRole_pkey");

            entity.ToTable("SysUserRole");

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CreatedAt).HasPrecision(6);

            entity.HasOne(d => d.Role).WithMany(p => p.SysUserRoles)
                .HasForeignKey(d => d.RoleId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SysRoleUser_RoleId");

            entity.HasOne(d => d.User).WithMany(p => p.SysUserRoles)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_SysRoleUser_UserId");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
