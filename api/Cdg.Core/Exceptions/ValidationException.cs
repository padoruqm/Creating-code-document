using System;
using System.Collections.Generic;

namespace Cdg.Core.Exceptions
{
    public class ValidationException : ApplicationException
    {
        private readonly IReadOnlyDictionary<string, string[]> _errors;

        public IReadOnlyDictionary<string, string[]> Errors
        {
            get { 
                return _errors; 
            }
        }

        public ValidationException(IReadOnlyDictionary<string, string[]> errors)
            : base("Lỗi kiểm tra dữ liệu.")
        {
            _errors = errors;
        }
    }
}