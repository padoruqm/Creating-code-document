using Cdg.API.Middleware;
using Cdg.Application;
using Cdg.Application.Features.Systems.SysUsers.Auths;
using Cdg.API.Hubs;
using Cdg.Application.Services.Implementations;
using Cdg.Application.Services.Interfaces;
using Cdg.Core;
using Cdg.Domain.Persistence;
using Cdg.Repository;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Reflection;
using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);
ConfigurationManager configuration = builder.Configuration;

// Add services to the container.
builder.Services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    options.JsonSerializerOptions.PropertyNamingPolicy = null;
});

builder.Services.AddDbContext<CdgContext>(options =>
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("DefaultConnection")
    )
);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddHttpContextAccessor();
builder.Services.AddTransient<ExceptionHandlingMiddleware>();

builder.Services.AddMediatR(cfg =>
{
    cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly());
});

builder.Services.AddMediatR(cfg =>
{
    cfg.RegisterServicesFromAssembly(typeof(LoginCommand).GetTypeInfo().Assembly);
});

builder.Services.AddScoped(typeof(ISysUserRepository), typeof(SysUserRepository));
builder.Services.AddApplicationServices();
builder.Services.AddApplicationRepositories();

builder.Services.AddHttpClient();
builder.Services.AddScoped<IAiModuleService, AiModuleService>();
builder.Services.AddScoped<ITitleGeneratorService, AnthropicTitleService>();
builder.Services.AddScoped<IFileService, CloudinaryService>();
builder.Services.AddScoped<ISupabaseStorageService, SupabaseStorageService>();
builder.Services.AddScoped<IDocumentGenerator, DocumentGenerator>();

// SignalR
builder.Services.AddSignalR();
builder.Services.AddScoped<INotificationPusher, SignalRNotificationPusher>();
builder.Services.AddScoped<INotificationCreator, NotificationCreatorService>();

builder.Services.AddCors();

builder.Services.AddControllersWithViews(option =>
{
    option.Filters.Add<AuthenticationFilter>();
});
builder.Services.Configure<IISServerOptions>(options =>
{
    options.MaxRequestBodySize = int.MaxValue;
});


var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseDeveloperExceptionPage();
}
app.UseSwagger();
app.UseSwaggerUI(options =>
{
    options.SwaggerEndpoint("/swagger/v1/swagger.json", "Cdg.API V1");
});

app.UseMiddleware<ExceptionHandlingMiddleware>();

app.UseCors(opts =>
{
    opts.AllowAnyHeader();
    opts.AllowAnyMethod();
    opts.AllowCredentials();
    opts.SetIsOriginAllowed(origin => true);
});

app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();

// SignalR Hub endpoint
app.MapHub<NotificationHub>("/hubs/notification");

app.Run();
