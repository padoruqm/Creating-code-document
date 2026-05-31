using Microsoft.AspNetCore.Http;

namespace Cdg.Application.Services.Interfaces
{
    public interface IFileService
    {
        Task<string> UploadImageAsync(IFormFile file, string folder = "avatars");
        Task DeleteImageAsync(string publicId);
    }
}
