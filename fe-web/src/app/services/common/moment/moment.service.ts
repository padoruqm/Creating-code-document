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
   * Trả về số thứ tự tuần trong năm (ISO 8601)
   */
  static getWeekOfYear(date: Date): number {
    const cul = new Intl.DateTimeFormat().resolvedOptions().locale;
    const firstDay = new Date(date.getFullYear(), 0, 1);
    const days = Math.floor((date.getTime() - firstDay.getTime()) / (24 * 60 * 60 * 1000));
    return Math.ceil((days + 1) / 7);
  }

  /**
   * Trả về số thứ tự tuần trong tháng
   */
  static getWeekOfMonth(date: Date): number {
    const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const weekOfYear = this.getWeekOfYear(date);
    const firstWeek = this.getWeekOfYear(startOfMonth);

    return weekOfYear - firstWeek + 1;
  }

  /**
   * Trả về ngày trong tuần (VD: "Chủ Nhật", "Thứ Hai", ...)
   */
  static getDayOfWeekName(date: Date, vietnamese = true): string {
    const daysVN = [
      "Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"
    ];

    if (vietnamese) {
      return daysVN[ date.getDay() ];
    } else {
      return date.toLocaleString('en-US', { weekday: 'long' });
    }
  }

  /**
   * Trả về khoảng thời gian (từ ngày - đến ngày) của tuần chứa ngày được truyền vào
   */
  static getWeekRange(date: Date): { start: Date, end: Date } {
    const dayOfWeek = date.getDay();
    const diff = (7 + (dayOfWeek - 1)) % 7;
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - diff);
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    return { start: startOfWeek, end: endOfWeek };
  }

  /**
   * Trả về số quý của năm từ một ngày
   */
  static getQuarterOfYear(date: Date): number {
    const month = date.getMonth() + 1;

    if (month >= 1 && month <= 3) return 1; // Quý 1
    if (month >= 4 && month <= 6) return 2; // Quý 2
    if (month >= 7 && month <= 9) return 3; // Quý 3
    return 4; // Quý 4
  }

  /**
   * Kiểm tra xem một năm có phải là năm nhuận không
   */
  static isLeapYear(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  }

  /**
   * Trả về số ngày trong tháng của một năm
   */
  static getDaysInMonth(year: number, month: number): number {
    return new Date(year, month, 0).getDate();
  }

  /**
   * Trả về số tuần trong năm (ISO 8601)
   */
  static getWeeksInYear(year: number): number {
    const firstDayOfYear = new Date(year, 0, 1);
    const lastDayOfYear = new Date(year, 11, 31);

    return this.getWeekOfYear(lastDayOfYear) - this.getWeekOfYear(firstDayOfYear) + 1;
  }

  /**
   * Trả về ngày đầu tiên và ngày cuối cùng của tháng trong năm
   */
  static getMonthRange(year: number, month: number): { startOfMonth: Date, endOfMonth: Date } {
    const firstDay = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0);

    return { startOfMonth: firstDay, endOfMonth: lastDay };
  }

  /**
   * Tính số ngày giữa hai ngày
   */
  static getDaysBetweenDates(startDate: Date, endDate: Date): number {
    const diffTime = endDate.getTime() - startDate.getTime();
    return Math.floor(diffTime / (1000 * 3600 * 24));
  }

  /**
   * Tính số tháng giữa hai ngày
   */
  static getMonthsBetweenDates(startDate: Date, endDate: Date): number {
    const months = (endDate.getFullYear() - startDate.getFullYear()) * 12 + endDate.getMonth() - startDate.getMonth();
    return months;
  }

  /**
   * Tính số năm giữa hai ngày
   */
  static getYearsBetweenDates(startDate: Date, endDate: Date): number {
    return endDate.getFullYear() - startDate.getFullYear();
  }

  /**
   * Trả về ngày đầu tiên và ngày cuối cùng của quý trong năm
   */
  static getQuarterRange(date: Date): { startOfQuarter: Date, endOfQuarter: Date } {
    const quarter = this.getQuarterOfYear(date);
    const startOfQuarter = new Date(date.getFullYear(), (quarter - 1) * 3, 1);
    const endOfQuarter = new Date(startOfQuarter);
    endOfQuarter.setMonth(startOfQuarter.getMonth() + 3);
    endOfQuarter.setDate(endOfQuarter.getDate() - 1);

    return { startOfQuarter, endOfQuarter };
  }

  /**
   * Chuyển đổi ngày sang chuỗi với định dạng cụ thể
   */
  static formatDate(date: Date, format = "yyyy-MM-dd"): string {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit' };
    if (format === "yyyy-MM-dd") {
      return date.toLocaleDateString('en-CA', options);
    } else {
      return date.toLocaleDateString('en-US', options);
    }
  }

  /**
   * Trả về số thứ tự của ngày trong tuần, tính từ Chủ Nhật (1 = Chủ Nhật, 7 = Thứ Bảy)
   */
  static getDayOfWeekSundayFirst(date: Date): number {
    return (date.getDay() === 0) ? 7 : date.getDay();
  }
}
