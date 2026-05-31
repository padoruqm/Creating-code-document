using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;

namespace Cdg.Core
{
    public static class PredicateBuilder
    {
        /// <summary>
        /// Visitor dùng để replace parameter trong expression
        /// </summary>
        private class ParameterReplacer : ExpressionVisitor
        {
            private readonly Dictionary<ParameterExpression, ParameterExpression> _map;

            public ParameterReplacer(Dictionary<ParameterExpression, ParameterExpression> map)
            {
                _map = map ?? new Dictionary<ParameterExpression, ParameterExpression>();
            }

            public static Expression ReplaceParameters(
                Dictionary<ParameterExpression, ParameterExpression> map, Expression exp)
            {
                return new ParameterReplacer(map).Visit(exp);
            }

            protected override Expression VisitParameter(ParameterExpression node)
            {
                if (_map.TryGetValue(node, out var replacement))
                {
                    node = replacement;
                }
                return base.VisitParameter(node);
            }
        }

        // BASIC

        public static Expression<Func<T, bool>> True<T>()
        {
            return x => true;
        }

        public static Expression<Func<T, bool>> False<T>()
        {
            return x => false;
        }

        public static Expression<Func<T, bool>> Create<T>(Expression<Func<T, bool>> predicate)
        {
            return predicate;
        }

        // AND / OR

        public static Expression<Func<T, bool>> And<T>(this Expression<Func<T, bool>> first,
            Expression<Func<T, bool>> second)
        {
            return first.Compose(second, Expression.AndAlso);
        }

        public static Expression<Func<T, bool>> Or<T>(this Expression<Func<T, bool>> first,
            Expression<Func<T, bool>> second)
        {
            return first.Compose(second, Expression.OrElse);
        }

        public static Expression<Func<T, bool>> Not<T>(this Expression<Func<T, bool>> expression)
        {
            return Expression.Lambda<Func<T, bool>>(
                Expression.Not(expression.Body),
                expression.Parameters);
        }

        // CORE COMPOSE

        private static Expression<Func<T, bool>> Compose<T>(this Expression<Func<T, bool>> first,
            Expression<Func<T, bool>> second, Func<Expression, Expression, Expression> merge)
        {
            // Map parameter từ second → first
            var parameterMap = first.Parameters
                .Select((f, i) => new { First = f, Second = second.Parameters[i] })
                .ToDictionary(p => p.Second, p => p.First);

            // Replace parameter trong second
            var secondBody = ParameterReplacer.ReplaceParameters(parameterMap, second.Body);

            // Merge 2 expression
            return Expression.Lambda<Func<T, bool>>(
                merge(first.Body, secondBody),
                first.Parameters);
        }
    }
}