using System;

namespace Cdg.Core
{
    public class ApiResponse
    {
        public bool IsError { get; set; }

        public int Code { get; set; }

        public string Message { get; set; }

        public object? Data { get; set; }

        public int Count { get; set; }

        public ApiResponse(bool isError = false, int code = 200, string message = "", object? data = null, int count = 0)
        {
            IsError = isError;
            Code = code;
            Message = message;
            Data = data;
            Count = count;
        }
    }
}