import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ 
  name: 'highlight' 
})
export class HighlightPipe implements PipeTransform {

  /**
   * Bỏ dấu tiếng Việt và chuyển thành lowercase
   */
  private removeVietnameseTones(str: string): string {
    if (!str) return '';
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  }

  /**
   * Highlight text dựa trên search term
   * @param text - Text gốc cần highlight
   * @param search - Từ khóa search
   * @returns HTML string với tag <mark>
   */
  transform(text: string, search: string): string {
    // Nếu không có text hoặc search → return text gốc
    if (!text || !search) return text;

    const keyword = this.removeVietnameseTones(search.trim());
    if (!keyword) return text;

    const normalizedText = this.removeVietnameseTones(text);

    let result = '';
    let lastIndex = 0;

    // Tìm tất cả vị trí match
    let currentIndex = 0;
    while (currentIndex < normalizedText.length) {
      const matchIndex = normalizedText.indexOf(keyword, currentIndex);
      
      if (matchIndex === -1) {
        // Không còn match nào nữa → thêm phần còn lại
        result += text.substring(lastIndex);
        break;
      }

      // Thêm phần text trước match
      result += text.substring(lastIndex, matchIndex);
      
      // Thêm phần match với highlight
      const matchEnd = matchIndex + keyword.length;
      result += `<mark class="font-highlight">${text.substring(matchIndex, matchEnd)}</mark>`;
      
      lastIndex = matchEnd;
      currentIndex = matchEnd;
    }

    return result;
  }
}