namespace Cdg.Application.Services.Interfaces
{
    public interface ISupabaseStorageService
    {
        /// <summary>Tải file lên Supabase Storage, trả về public URL.</summary>
        Task<string> UploadAsync(byte[] data, string storagePath, string contentType);

        string GetPublicUrl(string storagePath);
    }
}
