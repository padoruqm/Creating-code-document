import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class GeneratorService {
  // --- Password constants & pattern (tương đương C#) ---
  private static readonly LowerChars = 'abcdefghijklmnopqrstuvwxyz';
  private static readonly UpperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  private static readonly Digits = '0123456789';
  private static readonly Special = '!@#$%^&*()_+[]{}|;:,.<>?`~-=\\/';
  private static readonly AllChars =
    GeneratorService.LowerChars +
    GeneratorService.UpperChars +
    GeneratorService.Digits +
    GeneratorService.Special;

  // JS RegExp tương đương: >=1 thường, >=1 HOA, >=1 số, >=1 ký tự đặc biệt, không whitespace, tối thiểu 8
  private static readonly Pattern = new RegExp(
    '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^\\w\\s])[^\\s]{8,}$'
  );

  /** Tạo mật khẩu ngẫu nhiên an toàn (Crypto) */
  generatePassword(length: number, excludedChars?: string | null): string {
    if (length < 8) throw new Error('Length must be at least 8.');

    let available = GeneratorService.AllChars;
    if (excludedChars && excludedChars.length) {
      const exSet = new Set(excludedChars.split(''));
      available = [ ...available ].filter(c => !exSet.has(c)).join('');
      // Đảm bảo vẫn còn đủ ký tự để sinh
      if (available.length < 4) {
        throw new Error('Available characters too few after exclusion.');
      }
    }

    const pick = (pool: string) =>
      pool[ this.secureRandomInt(0, pool.length) ];

    const maxAttempts = 10;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const parts: string[] = [];
      // đảm bảo mỗi nhóm có ít nhất 1 ký tự
      parts.push(pick(GeneratorService.LowerChars));
      parts.push(pick(GeneratorService.UpperChars));
      parts.push(pick(GeneratorService.Digits));
      parts.push(pick(GeneratorService.Special));

      // điền phần còn lại
      while (parts.length < length) {
        parts.push(pick(available));
      }

      // shuffle Fisher-Yates bằng crypto
      const password = this.shuffle(parts).join('');

      if (GeneratorService.Pattern.test(password)) {
        return password; // trả về chuỗi đã shuffle (fixed so với C#)
      }
    }

    throw new Error('Failed to generate valid password after multiple attempts.');
  }

  /** Kiểm tra độ mạnh mật khẩu theo pattern */
  validatePassword(password: string | null | undefined): boolean {
    return !!password && GeneratorService.Pattern.test(password);
  }

  // --- Number ---

  /**
   * Sinh chuỗi số ngẫu nhiên có prefix.
   * - length: số chữ số.
   * - allowLeadingZero: cho phép số đầu là 0.
   * - secure: dùng crypto (mặc định true). Nếu false, dùng Math.random().
   *
   * Ghi chú: để tránh giới hạn Number/BigInt & độ chính xác,
   * ta sinh từng "digit" thay vì random theo khoảng min..max.
   */
  generateRandomNumber(
    prefix: string,
    length: number = 1,
    allowLeadingZero: boolean = true,
    secure: boolean = true
  ): string {
    if (length < 1 || length > 18) {
      throw new Error('Length must be between 1 and 18.');
    }

    const digits: number[] = new Array(length);
    const pickDigit = (min: number, maxExclusive: number) =>
      secure ? this.secureRandomInt(min, maxExclusive) : this.fastRandomInt(min, maxExclusive);

    // chữ số đầu
    const firstMin = allowLeadingZero ? 0 : 1;
    digits[ 0 ] = pickDigit(firstMin, 10);

    // các chữ số sau
    for (let i = 1; i < length; i++) {
      digits[ i ] = pickDigit(0, 10);
    }

    const numeric = digits.join('');
    return `${prefix}${numeric}`;
  }

  // --- Helpers ---

  /** secureRandomInt [min, max) dùng Web Crypto + rejection sampling (giảm bias) */
  private secureRandomInt(min: number, maxExclusive: number): number {
    if (!(maxExclusive > min)) throw new Error('maxExclusive must be > min');
    const range = maxExclusive - min;
    // tìm bound 2^k >= range
    const maxUint32 = 0xffffffff;
    const bucketSize = Math.floor((maxUint32 + 1) / range) * range;
    const buf = new Uint32Array(1);

    while (true) {
      crypto.getRandomValues(buf);
      const x = buf[ 0 ];
      if (x < bucketSize) {
        return min + (x % range);
      }
      // nếu rơi vào phần thừa -> bốc lại (rejection)
    }
  }

  /** Math.random() int [min, max) (không an toàn) */
  private fastRandomInt(min: number, maxExclusive: number): number {
    return Math.floor(Math.random() * (maxExclusive - min)) + min;
  }

  /** Fisher-Yates shuffle dùng secureRandomInt */
  private shuffle<T>(arr: T[]): T[] {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.secureRandomInt(0, i + 1);
      const tmp = a[ i ]; a[ i ] = a[ j ]; a[ j ] = tmp;
    }
    return a;
  }
}
