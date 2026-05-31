using System;
using System.IdentityModel.Tokens.Jwt;
using System.IO;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Cdg.Domain.Models;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace Cdg.Core
{
    public static class GenerationJwtToken
    {
        public static string GenerateJwtTokenUser(SysUser user, IConfiguration config)
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.UTF8.GetBytes(config["Encryp:TokenKey"]!);

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Issuer = config["Encryp:Issuer"],
                Audience = config["Encryp:Audience"],
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.Name, user.UserName!),
                    new Claim(ClaimTypes.Sid, user.Id.ToString())
                }),
                Expires = DateTime.UtcNow.AddHours(8),
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(key),
                    SecurityAlgorithms.HmacSha256
                )
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }

        public static string CalculateMD5Hash(string input)
        {
            using var md5 = MD5.Create();

            byte[] bytes = Encoding.UTF8.GetBytes(input);
            byte[] hash = md5.ComputeHash(bytes);

            StringBuilder builder = new StringBuilder();

            foreach (var b in hash)
            {
                builder.Append(b.ToString("x2"));
            }

            return builder.ToString();
        }

        public static byte[] EncryptAES(string plainText, IConfiguration config)
        {
            string key = config["Encryp:Key"]!;
            string iv = config["Encryp:IVKey"]!;

            using var aes = Aes.Create();

            aes.Key = Encoding.UTF8.GetBytes(key);
            aes.IV = Encoding.UTF8.GetBytes(iv);

            using var encryptor = aes.CreateEncryptor(aes.Key, aes.IV);
            using var memoryStream = new MemoryStream();

            using (var cryptoStream = new CryptoStream(memoryStream, encryptor, CryptoStreamMode.Write))
            using (var writer = new StreamWriter(cryptoStream))
            {
                writer.Write(plainText);
            }

            return memoryStream.ToArray();
        }

        public static string DecryptAES(string cipherText, IConfiguration config)
        {
            byte[] buffer = Convert.FromBase64String(cipherText);

            string key = config["Encryp:Key"]!;
            string iv = config["Encryp:IVKey"]!;

            using var aes = Aes.Create();

            aes.Key = Encoding.UTF8.GetBytes(key);
            aes.IV = Encoding.UTF8.GetBytes(iv);

            using var decryptor = aes.CreateDecryptor(aes.Key, aes.IV);
            using var memoryStream = new MemoryStream(buffer);
            using var cryptoStream = new CryptoStream(memoryStream, decryptor, CryptoStreamMode.Read);
            using var reader = new StreamReader(cryptoStream);

            return reader.ReadToEnd();
        }

        public static string GenerateRandomPassword()
        {
            const string chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#";

            byte[] randomBytes = new byte[12];

            using var rng = RandomNumberGenerator.Create();
            rng.GetBytes(randomBytes);

            StringBuilder password = new StringBuilder(12);

            foreach (var b in randomBytes)
            {
                password.Append(chars[b % chars.Length]);
            }

            return password.ToString();
        }
    }
}