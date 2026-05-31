using AutoMapper;
using Cdg.Application.Enums;
using Cdg.Application.Services.Interfaces;
using Cdg.Core;
using Cdg.Domain.Models;
using Cdg.Dto;
using Cdg.Repository;
using MediatR;
using Microsoft.Extensions.Logging;
using System.Text;
using System.Text.RegularExpressions;

namespace Cdg.Application.Features.Ais.AiChat.Commands
{
    public class GenerateAiDocumentCommand : BaseCommand, IRequest<ApiResponse>
    {
        public Guid SessionId { get; set; }
        public Guid? GuestKey { get; set; }
        public bool CurrentUserIsAdmin { get; set; }
        public string? FileName { get; set; }
        public byte[]? FileBytes { get; set; }
        public long FileSizeBytes { get; set; }
        public DocumentType DocumentType { get; set; } = DocumentType.Markdown;
    }

    public class GenerateAiDocumentHandler : IRequestHandler<GenerateAiDocumentCommand, ApiResponse>
    {
        private readonly IAiChatMessageRepository _messageRepository;
        private readonly IAiChatSessionRepository _sessionRepository;
        private readonly IAiChatLimitService _aiChatLimitService;
        private readonly IAiModuleService _aiModuleService;
        private readonly ITitleGeneratorService _titleGenerator;
        private readonly INotificationCreator _notifier;
        private readonly ISupabaseStorageService _storage;
        private readonly IDocumentGenerator _docGenerator;
        private readonly IMapper _mapper;
        private readonly IUnitOfWork _unitOfWork;
        private readonly ILogger<GenerateAiDocumentHandler> _logger;

        public GenerateAiDocumentHandler(
            IAiChatMessageRepository messageRepository,
            IAiChatSessionRepository sessionRepository,
            IAiChatLimitService aiChatLimitService,
            IAiModuleService aiModuleService,
            ITitleGeneratorService titleGenerator,
            INotificationCreator notifier,
            ISupabaseStorageService storage,
            IDocumentGenerator docGenerator,
            IMapper mapper,
            IUnitOfWork unitOfWork,
            ILogger<GenerateAiDocumentHandler> logger)
        {
            _messageRepository = messageRepository ?? throw new ArgumentNullException(nameof(messageRepository));
            _sessionRepository = sessionRepository ?? throw new ArgumentNullException(nameof(sessionRepository));
            _aiChatLimitService = aiChatLimitService ?? throw new ArgumentNullException(nameof(aiChatLimitService));
            _aiModuleService = aiModuleService ?? throw new ArgumentNullException(nameof(aiModuleService));
            _titleGenerator = titleGenerator ?? throw new ArgumentNullException(nameof(titleGenerator));
            _notifier = notifier ?? throw new ArgumentNullException(nameof(notifier));
            _storage = storage ?? throw new ArgumentNullException(nameof(storage));
            _docGenerator = docGenerator ?? throw new ArgumentNullException(nameof(docGenerator));
            _mapper = mapper ?? throw new ArgumentNullException(nameof(mapper));
            _unitOfWork = unitOfWork ?? throw new ArgumentNullException(nameof(unitOfWork));
            _logger = logger ?? throw new ArgumentNullException(nameof(logger));
        }

        public async Task<ApiResponse> Handle(GenerateAiDocumentCommand request, CancellationToken cancellationToken)
        {
            try
            {
                var actorValidation = _aiChatLimitService.ValidateActor(request.CurrentUserId, request.GuestKey);
                if (actorValidation != null)
                    return actorValidation;

                var session = await _sessionRepository.GetByIdAsync(request.SessionId);
                if (session == null)
                    return new ApiResponse(true, 404, "Không tìm thấy dữ liệu.");

                if (!_aiChatLimitService.HasSessionAccess(session, request.CurrentUserId, request.GuestKey))
                    return _aiChatLimitService.CreateSessionAccessDeniedResponse();

                var quotaResponse = await _aiChatLimitService.ValidateUploadAsync(
                    request.CurrentUserId,
                    request.GuestKey,
                    request.FileSizeBytes,
                    request.CurrentUserIsAdmin);
                if (quotaResponse != null)
                    return quotaResponse;

                var tokenQuotaResponse = await _aiChatLimitService.ValidateTokenAsync(
                    request.CurrentUserId,
                    request.GuestKey,
                    request.CurrentUserIsAdmin);
                if (tokenQuotaResponse != null)
                    return tokenQuotaResponse;

                var codeStoragePath = $"code/{Guid.NewGuid()}_{request.FileName}";
                var codeUrl = await _storage.UploadAsync(
                    request.FileBytes!,
                    codeStoragePath,
                    "text/x-python");

                var userMessage = new AiChatMessage
                {
                    Id = Guid.NewGuid(),
                    SessionId = request.SessionId,
                    Role = "user",
                    Content = $"Tải lên file: {request.FileName}",
                    FileName = request.FileName,
                    FilePath = codeUrl,
                    CreatedAt = DateTime.UtcNow,
                };
                _messageRepository.Add(userMessage);

                var code = Encoding.UTF8.GetString(request.FileBytes!);
                var codeUnits = ExtractPythonDocumentationUnits(code, request.FileName!);
                var aiResult = await GenerateDocumentationForUnitsAsync(codeUnits, request.FileName!);

                string? documentUrl = null;
                string? documentFileName = null;

                if (aiResult.IsSuccess && !string.IsNullOrWhiteSpace(aiResult.Documentation))
                {
                    var docResult = await _docGenerator.GenerateAsync(
                        aiResult.Documentation,
                        request.FileName!,
                        request.DocumentType);

                    documentFileName = Path.GetFileNameWithoutExtension(request.FileName)
                                     + "_doc" + docResult.Extension;

                    var docStoragePath = $"documents/{Guid.NewGuid()}_{documentFileName}";
                    documentUrl = await _storage.UploadAsync(
                        docResult.Bytes,
                        docStoragePath,
                        docResult.ContentType);
                }

                var assistantMessage = new AiChatMessage
                {
                    Id = Guid.NewGuid(),
                    SessionId = request.SessionId,
                    Role = "assistant",
                    Content = aiResult.IsSuccess
                        ? aiResult.Documentation
                        : $"Lỗi sinh documentation: {aiResult.ErrorMessage}",
                    FileName = documentFileName,
                    FilePath = documentUrl,
                    PromptTokens = aiResult.PromptTokens,
                    CompletionTokens = aiResult.CompletionTokens,
                    TotalTokens = aiResult.TotalTokens,
                    CreatedAt = DateTime.UtcNow,
                };
                _messageRepository.Add(assistantMessage);

                session.UpdateAt = DateTime.UtcNow;
                string? newTitle = null;

                if (session.Title == "New Chat")
                {
                    var count = await _messageRepository.GetCountAsync(
                        x => x.SessionId == request.SessionId, null);
                    if (count == 0)
                    {
                        newTitle = await _titleGenerator.GenerateTitleAsync(
                            $"Tạo tài liệu cho file {request.FileName}", cancellationToken);
                        session.Title = newTitle;
                    }
                }

                _sessionRepository.Update(session);
                await _unitOfWork.SaveChangesAsync();

                if (request.CurrentUserId.HasValue)
                {
                    if (aiResult.IsSuccess)
                    {
                        await _notifier.CreateAsync(
                            userId: request.CurrentUserId.Value,
                            title: "Tạo tài liệu thành công",
                            content: $"Tài liệu cho \"{request.FileName}\" đã sẵn sàng tải về.",
                            path: "/home-chat",
                            module: "AI");
                    }
                    else
                    {
                        await _notifier.CreateAsync(
                            userId: request.CurrentUserId.Value,
                            title: "Tạo tài liệu thất bại",
                            content: $"Không thể xử lý \"{request.FileName}\". Vui lòng thử lại.",
                            path: "/home-chat",
                            module: "AI");
                    }
                }

                return new ApiResponse(false, 200, "Thao tác thành công!", new
                {
                    UserMessage = _mapper.Map<AiChatMessageDto>(userMessage),
                    AssistantMessage = _mapper.Map<AiChatMessageDto>(assistantMessage),
                    SessionTitle = newTitle,
                }, 1);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "GenerateAiDocumentHandler error");
                await _unitOfWork.LogErrorAsync("GenerateAiDocumentHandler", ex);
                return new ApiResponse(true, 101, "Lỗi xử lý file.");
            }
        }

        private async Task<AiModuleResult> GenerateDocumentationForUnitsAsync(
            IReadOnlyList<PythonDocumentationUnit> codeUnits,
            string fileName)
        {
            if (codeUnits.Count == 1 && codeUnits[0].Name == fileName)
                return await _aiModuleService.GenerateDocumentationAsync(codeUnits[0].Code, fileName);

            var content = new StringBuilder();
            content.AppendLine($"# Documentation: {Path.GetFileName(fileName)}");

            var result = new AiModuleResult { IsSuccess = true };
            var hasSuccessfulSection = false;
            var batchResults = await _aiModuleService.GenerateDocumentationBatchAsync(
                codeUnits.Select(unit => new AiModuleRequestItem
                {
                    Code = unit.Code,
                    FileName = unit.Name,
                }).ToArray());

            for (var i = 0; i < codeUnits.Count; i++)
            {
                var unit = codeUnits[i];
                var unitResult = i < batchResults.Count
                    ? batchResults[i]
                    : new AiModuleResult
                    {
                        IsSuccess = false,
                        ErrorMessage = "AI module trả về thiếu kết quả cho một số hàm.",
                    };

                result.PromptTokens += unitResult.PromptTokens;
                result.CompletionTokens += unitResult.CompletionTokens;
                result.TotalTokens += unitResult.TotalTokens;

                if (!unitResult.IsSuccess)
                {
                    content.AppendLine();
                    content.AppendLine($"## {unit.Name}");
                    content.AppendLine($"Không thể sinh documentation: {unitResult.ErrorMessage}");
                    result.IsSuccess = false;
                    result.ErrorMessage ??= unitResult.ErrorMessage;
                    continue;
                }

                if (!string.IsNullOrWhiteSpace(unitResult.Documentation))
                {
                    content.AppendLine();
                    content.AppendLine(unitResult.Documentation.Trim());
                    hasSuccessfulSection = true;
                }
            }

            result.Documentation = content.ToString().Trim();
            result.IsSuccess = hasSuccessfulSection;
            result.ErrorMessage = hasSuccessfulSection ? null : result.ErrorMessage ?? "Không sinh được documentation từ AI module.";
            return result;
        }

        private static IReadOnlyList<PythonDocumentationUnit> ExtractPythonDocumentationUnits(string code, string fileName)
        {
            var normalized = code.Replace("\r\n", "\n");
            var matches = Regex.Matches(
                normalized,
                @"(?m)^(?<kind>class|def)\s+(?<name>[A-Za-z_][A-Za-z0-9_]*)\s*[\(:]",
                RegexOptions.CultureInvariant);

            if (matches.Count == 0)
                return [new PythonDocumentationUnit(fileName, code)];

            var units = new List<PythonDocumentationUnit>();
            for (var i = 0; i < matches.Count; i++)
            {
                var start = matches[i].Index;
                var end = i + 1 < matches.Count ? matches[i + 1].Index : normalized.Length;
                var unitCode = normalized[start..end].Trim();
                var kind = matches[i].Groups["kind"].Value;
                var name = matches[i].Groups["name"].Value;

                if (!string.IsNullOrWhiteSpace(unitCode))
                    units.Add(new PythonDocumentationUnit($"{kind} {name}", unitCode));
            }

            return units.Count > 0 ? units : [new PythonDocumentationUnit(fileName, code)];
        }

        private sealed record PythonDocumentationUnit(string Name, string Code);
    }
}
