using Cdg.Application.Features.Ais.AiChat.Queries;
using Cdg.Core;
using Cdg.Domain.Models;
using Microsoft.EntityFrameworkCore.Query;
using System.Linq.Expressions;

namespace Cdg.Application.Features.Ais.AiChat
{
    public static class SessionSpecification
    {
        #region Predicate
        public static Expression<Func<AiChatSession, bool>>? Predicate(GetAiChatSessionQuery request)
        {
            Expression<Func<AiChatSession, bool>> predicate = PredicateBuilder.True<AiChatSession>();
            if (request.UserId.HasValue)
                predicate = predicate.And(x => x.UserId == request.UserId);
            if (request.GuestKey.HasValue)
                predicate = predicate.And(x => x.GuestKey == request.GuestKey);
            if (!string.IsNullOrEmpty(request.Filter))
                predicate = predicate.And(x => x.Title.ToLower().Contains(request.Filter.ToLower()));
            return predicate;
        }
        #endregion

        #region Order
        public static Func<IQueryable<AiChatSession>, IOrderedQueryable<object>>? Order()
            => o => o.OrderByDescending(x => x.UpdateAt ?? x.CreatedAt);
        #endregion

        #region Include
        public static Func<IQueryable<AiChatSession>, IIncludableQueryable<AiChatSession, object>>? Include() => null;
        #endregion
    }

    public static class MessageSpecification
    {
        #region Predicate
        public static Expression<Func<AiChatMessage, bool>>? Predicate(GetAiChatMessageQuery request)
        {
            Expression<Func<AiChatMessage, bool>> predicate = PredicateBuilder.True<AiChatMessage>();
            if (request.SessionId.HasValue)
                predicate = predicate.And(x => x.SessionId == request.SessionId);
            return predicate;
        }
        #endregion

        #region Order
        public static Func<IQueryable<AiChatMessage>, IOrderedQueryable<object>>? Order()
            => o => o.OrderBy(x => x.CreatedAt);
        #endregion

        #region Include
        public static Func<IQueryable<AiChatMessage>, IIncludableQueryable<AiChatMessage, object>>? Include() => null;
        #endregion
    }
}
