using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace Cdg.Core
{
    public static class OtpSecurityHelper
    {
        public const string ForgotPasswordPurpose = "FORGOT_PASSWORD";
        public const string ForgotPasswordResetPurpose = "FORGOT_PASSWORD_RESET";
        public const int ForgotPasswordOtpLength = 6;
        public const int ForgotPasswordOtpExpiresInMinutes = 5;
        public const int ForgotPasswordMaxAttempts = 5;
        public const int ForgotPasswordRequestCooldownSeconds = 60;
        public const int ForgotPasswordMaxRequestsPerHour = 5;
        public const int ForgotPasswordResetTokenExpiresInMinutes = 10;

        public static string NormalizeEmail(string? email)
        {
            return (email ?? string.Empty).Trim().ToLowerInvariant();
        }

        public static string GenerateNumericOtp(int length = ForgotPasswordOtpLength)
        {
            var digits = new char[length];

            for (int index = 0; index < length; index++)
            {
                digits[index] = (char)('0' + RandomNumberGenerator.GetInt32(0, 10));
            }

            return new string(digits);
        }

        public static string HashOtp(string email, string purpose, string otp, IConfiguration config)
        {
            string payload = $"{NormalizeEmail(email)}|{purpose}|{otp}";
            byte[] secret = Encoding.UTF8.GetBytes(GetTokenSecret(config));
            byte[] value = Encoding.UTF8.GetBytes(payload);

            using var hmac = new HMACSHA256(secret);
            byte[] hash = hmac.ComputeHash(value);
            var builder = new StringBuilder(hash.Length * 2);

            foreach (byte item in hash)
            {
                builder.Append(item.ToString("x2"));
            }

            return builder.ToString();
        }

        public static bool VerifyOtp(string email, string purpose, string otp, string expectedHash, IConfiguration config)
        {
            string computedHash = HashOtp(email, purpose, otp, config);
            byte[] computedBytes = Encoding.UTF8.GetBytes(computedHash);
            byte[] expectedBytes = Encoding.UTF8.GetBytes(expectedHash ?? string.Empty);

            if (computedBytes.Length != expectedBytes.Length)
            {
                return false;
            }

            return CryptographicOperations.FixedTimeEquals(computedBytes, expectedBytes);
        }

        public static string GenerateForgotPasswordResetToken(Guid userId, Guid otpId, string email, IConfiguration config, DateTime expiredAt)
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            byte[] key = Encoding.UTF8.GetBytes(GetTokenSecret(config));

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Issuer = config["Encryp:Issuer"],
                Audience = config["Encryp:Audience"],
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.Sid, userId.ToString()),
                    new Claim(ClaimTypes.Email, NormalizeEmail(email)),
                    new Claim("purpose", ForgotPasswordResetPurpose),
                    new Claim("otp_id", otpId.ToString())
                }),
                Expires = expiredAt,
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(key),
                    SecurityAlgorithms.HmacSha256
                )
            };

            SecurityToken token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }

        public static bool TryValidateForgotPasswordResetToken(string? token, string? email, IConfiguration config,
            out Guid userId, out Guid otpId)
        {
            userId = Guid.Empty;
            otpId = Guid.Empty;

            if (string.IsNullOrWhiteSpace(token))
            {
                return false;
            }

            var tokenHandler = new JwtSecurityTokenHandler();
            var validationParameters = new TokenValidationParameters
            {
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(GetTokenSecret(config))),
                ValidateIssuer = true,
                ValidIssuer = config["Encryp:Issuer"],
                ValidateAudience = true,
                ValidAudience = config["Encryp:Audience"],
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero
            };

            try
            {
                ClaimsPrincipal principal = tokenHandler.ValidateToken(token, validationParameters, out _);
                string? purpose = principal.Claims.FirstOrDefault(x => x.Type == "purpose")?.Value;
                string? tokenEmail = principal.Claims.FirstOrDefault(x => x.Type == ClaimTypes.Email)?.Value;
                string? userIdValue = principal.Claims.FirstOrDefault(x => x.Type == ClaimTypes.Sid)?.Value;
                string? otpIdValue = principal.Claims.FirstOrDefault(x => x.Type == "otp_id")?.Value;

                if (purpose != ForgotPasswordResetPurpose)
                {
                    return false;
                }

                if (!Guid.TryParse(userIdValue, out userId) || !Guid.TryParse(otpIdValue, out otpId))
                {
                    return false;
                }

                return NormalizeEmail(tokenEmail) == NormalizeEmail(email);
            }
            catch
            {
                return false;
            }
        }

        private static string GetTokenSecret(IConfiguration config)
        {
            string? secret = config["Encryp:TokenKey"];

            if (string.IsNullOrWhiteSpace(secret))
            {
                throw new InvalidOperationException("Encryp:TokenKey is missing.");
            }

            return secret;
        }
    }
}
