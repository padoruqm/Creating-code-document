/**
 * Trả về extension của file (bao gồm dấu chấm).
 * Ví dụ: "main.py" → ".py"
 */
export function getExtension(fileName: string): string {
  return fileName.slice(fileName.lastIndexOf('.'));
}

/**
 * Kiểm tra file .py
 */
export function isPythonFile(fileName: string): boolean {
  return fileName.toLowerCase().endsWith('.py');
}

/**
 * Format kích thước file bytes → KB/MB
 */
export function formatFileSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024)       return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Lấy MIME type dựa theo tên file
 */
export function getMimeType(fileName: string): string {
  const ext = getExtension(fileName).toLowerCase();
  const map: Record<string, string> = {
    '.py':   'text/x-python',
    '.pdf':  'application/pdf',
    '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    '.md':   'text/markdown',
    '.txt':  'text/plain',
  };
  return map[ext] ?? 'application/octet-stream';
}
