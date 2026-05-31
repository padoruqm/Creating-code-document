using System;

namespace Cdg.Core.Exceptions
{
    public class NotFoundException : ApplicationException
    {
        public NotFoundException(string name, object key)
            : base($"{name}\" ({key}) không tồn tại.")
        {
        }
    }
}
