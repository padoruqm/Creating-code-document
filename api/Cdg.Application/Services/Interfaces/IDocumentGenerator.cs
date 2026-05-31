using Cdg.Application.Enums;

namespace Cdg.Application.Services.Interfaces
{
    public interface IDocumentGenerator
    {
        Task<DocumentResult> GenerateAsync(string content, string originalFileName, DocumentType type);
    }

    public record DocumentResult(byte[] Bytes, string ContentType, string Extension);
}
