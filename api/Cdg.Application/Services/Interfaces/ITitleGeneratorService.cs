namespace Cdg.Application.Services.Interfaces
{
    public interface ITitleGeneratorService
    {
        Task<string> GenerateTitleAsync(string firstMessage, CancellationToken cancellationToken = default);
    }
}
