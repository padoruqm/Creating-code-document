// Converts.cs
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace Cdg.Application
{
    public static class Converts
    {
        #region String

        public static string ToSlug(this string text)
        {
            if (string.IsNullOrWhiteSpace(text)) return string.Empty;

            text = text.ToLowerInvariant().Trim();
            text = RemoveVietnameseDiacritics(text);
            text = Regex.Replace(text, @"[^a-z0-9\s-]", "");
            text = Regex.Replace(text, @"\s+", "-");
            text = Regex.Replace(text, @"-+", "-");
            return text.Trim('-');
        }

        public static string RemoveVietnameseDiacritics(this string text)
        {
            if (string.IsNullOrWhiteSpace(text)) return text;

            string normalized = text.Normalize(NormalizationForm.FormD);
            var sb = new StringBuilder();
            foreach (char c in normalized)
            {
                if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark)
                    sb.Append(c);
            }
            return sb.ToString()
                     .Replace("đ", "d")
                     .Replace("Đ", "D")
                     .Normalize(NormalizationForm.FormC);
        }

        public static string ToCamelCase(this string text)
        {
            if (string.IsNullOrWhiteSpace(text)) return text;
            return char.ToLowerInvariant(text[0]) + text.Substring(1);
        }

        public static string ToSnakeCase(this string text)
        {
            if (string.IsNullOrWhiteSpace(text)) return text;
            return Regex.Replace(text, "(?<!^)([A-Z])", "_$1").ToLower();
        }

        public static string Truncate(this string text, int maxLength, string suffix = "...")
        {
            if (string.IsNullOrEmpty(text) || text.Length <= maxLength) return text;
            return text.Substring(0, maxLength - suffix.Length) + suffix;
        }

        public static string MaskEmail(this string email)
        {
            if (string.IsNullOrWhiteSpace(email)) return email;
            var parts = email.Split('@');
            if (parts.Length != 2) return email;
            string name = parts[0];
            string masked = name.Length <= 2
                ? new string('*', name.Length)
                : name[0] + new string('*', name.Length - 2) + name[^1];
            return $"{masked}@{parts[1]}";
        }

        public static string MaskPhone(this string phone)
        {
            if (string.IsNullOrWhiteSpace(phone) || phone.Length < 4) return phone;
            return new string('*', phone.Length - 4) + phone.Substring(phone.Length - 4);
        }

        #endregion

        #region Number

        public static string ToVnCurrency(this decimal amount)
            => $"{amount:N0} ₫";

        public static string ToFileSizeString(this long bytes)
        {
            string[] sizes = { "B", "KB", "MB", "GB", "TB" };
            double len = bytes;
            int order = 0;
            while (len >= 1024 && order < sizes.Length - 1)
            {
                order++;
                len /= 1024;
            }
            return $"{len:0.##} {sizes[order]}";
        }

        public static bool TryParseInt(this string value, out int result)
            => int.TryParse(value, out result);

        public static bool TryParseDecimal(this string value, out decimal result)
            => decimal.TryParse(value, NumberStyles.Any, CultureInfo.InvariantCulture, out result);

        #endregion

        #region DateTime

        public static string ToDisplayDate(this DateTime dt)
            => dt.ToString(Constants.DateTimeFormat.Date);

        public static string ToDisplayDateTime(this DateTime dt)
            => dt.ToString(Constants.DateTimeFormat.DateTime);

        public static string ToIso8601(this DateTime dt)
            => dt.ToUniversalTime().ToString(Constants.DateTimeFormat.Iso8601);

        public static long ToUnixTimestamp(this DateTime dt)
            => new DateTimeOffset(dt.ToUniversalTime()).ToUnixTimeSeconds();

        public static DateTime FromUnixTimestamp(this long unixTime)
            => DateTimeOffset.FromUnixTimeSeconds(unixTime).UtcDateTime;

        public static string ToRelativeTime(this DateTime dt)
        {
            var diff = DateTime.UtcNow - dt.ToUniversalTime();
            if (diff.TotalSeconds < 60) return "Vừa xong";
            if (diff.TotalMinutes < 60) return $"{(int)diff.TotalMinutes} phút trước";
            if (diff.TotalHours < 24) return $"{(int)diff.TotalHours} giờ trước";
            if (diff.TotalDays < 30) return $"{(int)diff.TotalDays} ngày trước";
            if (diff.TotalDays < 365) return $"{(int)(diff.TotalDays / 30)} tháng trước";
            return $"{(int)(diff.TotalDays / 365)} năm trước";
        }

        public static bool IsWeekend(this DateTime dt)
            => dt.DayOfWeek == DayOfWeek.Saturday || dt.DayOfWeek == DayOfWeek.Sunday;

        #endregion

        #region Json

        public static string ToJson(this object obj, bool indented = false)
            => JsonSerializer.Serialize(obj, new JsonSerializerOptions
            {
                WriteIndented = indented,
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            });

        public static T? FromJson<T>(this string json)
        {
            if (string.IsNullOrWhiteSpace(json)) return default;
            return JsonSerializer.Deserialize<T>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });
        }

        #endregion

        #region Base64

        public static string ToBase64(this string text)
            => Convert.ToBase64String(Encoding.UTF8.GetBytes(text));

        public static string FromBase64(this string base64)
            => Encoding.UTF8.GetString(Convert.FromBase64String(base64));

        #endregion

        #region Enum

        public static string ToDisplayName(this Enum value)
        {
            var field = value.GetType().GetField(value.ToString());
            if (field == null) return value.ToString();
            var attr = Attribute.GetCustomAttribute(field,
                typeof(System.ComponentModel.DescriptionAttribute))
                as System.ComponentModel.DescriptionAttribute;
            return attr?.Description ?? value.ToString();
        }

        public static T ToEnum<T>(this string value, T defaultValue = default) where T : struct, Enum
            => Enum.TryParse<T>(value, ignoreCase: true, out var result) ? result : defaultValue;

        #endregion
    }
}