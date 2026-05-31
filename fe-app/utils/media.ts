import { Config } from '@/constants/config';

type UserLike = {
  FullName?: string | null;
  UserName?: string | null;
};

export function resolveMediaUrl(uri?: string | null): string | null {
  if (!uri?.trim()) return null;

  const value = uri.trim();
  if (/^(https?:)?\/\//i.test(value) || value.startsWith('data:') || value.startsWith('file:')) {
    return value;
  }

  const baseUrl = Config.API_BASE_URL.replace(/\/+$/, '');
  return value.startsWith('/') ? `${baseUrl}${value}` : `${baseUrl}/${value}`;
}

export function getUserDisplayName(user?: UserLike | null): string {
  return user?.FullName?.trim() || user?.UserName?.trim() || 'User';
}

export function getUserInitials(user?: UserLike | null): string {
  const fullName = user?.FullName?.trim();
  if (fullName) {
    const initials = fullName
      .split(/\s+/)
      .map((part) => part.charAt(0))
      .join('')
      .slice(0, 2)
      .toUpperCase();

    if (initials) return initials;
  }

  return user?.UserName?.slice(0, 2).toUpperCase() || 'U';
}
