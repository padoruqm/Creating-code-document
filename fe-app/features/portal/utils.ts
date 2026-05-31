import type { SysFeedback } from '@/models/feedback';
import type { SysNews } from '@/models/news';

export interface PortalNewsItem extends SysNews {
  thumbnail: string | null;
  excerpt: string;
}

export function stripHtml(value?: string | null): string {
  if (!value) return '';
  return value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

export function extractFirstImage(content?: string | null): string | null {
  if (!content) return null;

  const match = content.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match?.[1] ?? null;
}

export function buildExcerpt(description?: string | null, content?: string | null): string {
  const normalizedDescription = description?.replace(/\s+/g, ' ').trim();
  if (normalizedDescription) {
    return normalizedDescription;
  }

  const text = stripHtml(content);
  if (!text) return '';

  return text.length > 180 ? `${text.slice(0, 177).trim()}...` : text;
}

export function mapPortalNewsItem(item: SysNews): PortalNewsItem {
  return {
    ...item,
    thumbnail: extractFirstImage(item.Content),
    excerpt: buildExcerpt(item.Description, item.Content),
  };
}

export function formatPortalDate(value?: string | null): string {
  if (!value) return '';

  try {
    return new Date(value).toLocaleDateString('vi-VN');
  } catch {
    return '';
  }
}

export function getFeedbackDisplayName(item: SysFeedback): string {
  if (item.IsAnonymous) {
    return 'Người dùng ẩn danh';
  }

  return item.FullName || item.Email || 'Khach';
}

export function getFeedbackInitial(item: SysFeedback): string {
  return getFeedbackDisplayName(item).trim().charAt(0).toUpperCase();
}
