export class Moments {
  constructor(c?: Moments) {
    if (c !== undefined && c !== null) {
      Object.assign(this, c);
    }
  }
}
// src/app/shared/utils/date-time-common.service.ts
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class MomentService {

  /**
   * ISO-8601 week number (tuần trong năm, tuần bắt đầu Thứ Hai,
   * tuần 1 là tuần có >= 4 ngày của năm).
   */
  getWeekOfYear(date: Date): number {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    // Chuyển về "thứ Năm" của tuần hiện tại (thuật toán ISO)
    const day = (d.getUTCDay() + 6) % 7; // Mon=0..Sun=6
    d.setUTCDate(d.getUTCDate() + 3 - day);

    const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
    const firstDay = (firstThursday.getUTCDay() + 6) % 7; // Mon=0..Sun=6
    firstThursday.setUTCDate(firstThursday.getUTCDate() - firstDay + 3);

    const diffDays = Math.round((d.getTime() - firstThursday.getTime()) / 86400000);
    return 1 + Math.floor(diffDays / 7);
  }

  /**
   * Tuần trong tháng (cách tính theo layout lịch: tuần bắt đầu Thứ Hai).
   * Tính bằng số tuần (thứ Hai) từ đầu tháng đến tuần của ngày truyền vào.
   */
  getWeekOfMonth(date: Date): number {
    const startOfWeek = this.getStartOfWeek(date);              // Monday của tuần hiện tại
    const firstOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const startOfWeekMonth = this.getStartOfWeek(firstOfMonth); // Monday của tuần chứa ngày 1
    const diffDays = Math.floor((startOfWeek.getTime() - startOfWeekMonth.getTime()) / 86400000);
    return Math.floor(diffDays / 7) + 1;
  }

  /**
   * Tên ngày trong tuần (VD: "Thứ Hai", "Chủ nhật").
   * vietnamese=true để trả về tiếng Việt, false dùng locale tiếng Anh.
   */
  getDayOfWeekName(date: Date, vietnamese: boolean = true): string {
    if (vietnamese) {
      const daysVN = [ 'Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy' ];
      return daysVN[ date.getDay() ];
    }
    // Bạn có thể đổi 'en-US' sang locale mong muốn
    return new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(date);
  }

  /**
   * Khoảng (từ ngày - đến ngày) của tuần chứa ngày truyền vào.
   * Tuần bắt đầu Thứ Hai, kết thúc Chủ nhật.
   */
  getWeekRange(date: Date): { start: Date; end: Date } {
    const start = this.getStartOfWeek(date);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { start, end };
  }

  /** --- Helpers --- */

  /** Trả về Monday (00:00) của tuần chứa date. */
  private getStartOfWeek(date: Date): Date {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const day = (d.getDay() + 6) % 7; // Mon=0..Sun=6
    d.setDate(d.getDate() - day);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  /** Số tuần ISO của một năm (52 hoặc 53) — hữu ích nếu bạn cần kiểm tra biên năm. */
  weeksInISOYear(year: number): number {
    // Tuần của ngày 28/12 luôn là tuần cuối cùng của năm ISO
    const wk = this.getWeekOfYear(new Date(year, 11, 28));
    return wk; // 52 hoặc 53
  }
}
