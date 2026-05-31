export class Generators {
  /** Tạo mật khẩu ngẫu nhiên **/
  static Password = class {
    private static readonly LOWER_CHARS = 'abcdefghijklmnopqrstuvwxyz';
    private static readonly UPPER_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    private static readonly DIGITS = '0123456789';
    private static readonly SPECIAL_CHARS = '!@#$%^&*()_+[]{}|;:,.<>?`~-=\\/';

    // Tất cả ký tự có thể dùng
    private static readonly ALL_CHARS =
      this.LOWER_CHARS + this.UPPER_CHARS + this.DIGITS + this.SPECIAL_CHARS;

    // Pattern regex: ít nhất 1 chữ thường, 1 chữ hoa, 1 số, 1 ký tự đặc biệt, không có space, tối thiểu 8 ký tự
    private static readonly PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])[^\s]{8,}$/;

    /**
     * Tạo mật khẩu ngẫu nhiên
     * @param length Độ dài mật khẩu (tối thiểu 8)
     * @returns Mật khẩu ngẫu nhiên
     */
    static generate(length: number = 8): string {
      if (length < 8) length = 8; // Đảm bảo tối thiểu 8 ký tự

      const chars: string[] = [];

      // Đảm bảo có ít nhất 1 ký tự từ mỗi nhóm
      chars.push(this.LOWER_CHARS[ this.randomInt(this.LOWER_CHARS.length) ]);
      chars.push(this.UPPER_CHARS[ this.randomInt(this.UPPER_CHARS.length) ]);
      chars.push(this.DIGITS[ this.randomInt(this.DIGITS.length) ]);
      chars.push(this.SPECIAL_CHARS[ this.randomInt(this.SPECIAL_CHARS.length) ]);

      // Thêm các ký tự ngẫu nhiên còn lại
      for (let i = chars.length; i < length; i++) {
        chars.push(this.ALL_CHARS[ this.randomInt(this.ALL_CHARS.length) ]);
      }

      // Xáo trộn mảng để tránh pattern dự đoán được
      const password = this.shuffle(chars).join('');

      // Nếu không match pattern (trường hợp hiếm), tạo lại
      if (!this.validate(password)) {
        return this.generate(length);
      }

      return password;
    }

    /**
     * Kiểm tra mật khẩu có hợp lệ không
     * @param password Mật khẩu cần kiểm tra
     * @returns true nếu hợp lệ
     */
    static validate(password: string): boolean {
      return this.PATTERN.test(password);
    }

    /**
     * Tạo số ngẫu nhiên từ 0 đến max-1
     */
    private static randomInt(max: number): number {
      return Math.floor(Math.random() * max);
    }

    /**
     * Xáo trộn mảng (Fisher-Yates shuffle)
     */
    private static shuffle<T>(array: T[]): T[] {
      const result = [ ...array ];
      for (let i = result.length - 1; i > 0; i--) {
        const j = this.randomInt(i + 1);
        [ result[ i ], result[ j ] ] = [ result[ j ], result[ i ] ];
      }
      return result;
    }
  };

  /** Tạo mã xác thực ngẫu nhiên **/
  static Captcha = class {
    private static readonly CHARS_EASY = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Loại bỏ ký tự dễ nhầm: I, O, 0, 1
    private static readonly CHARS_HARD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    private static readonly CHARS_NUMERIC = '0123456789';

    /**
     * Tạo mã CAPTCHA ngẫu nhiên
     * @param length Độ dài CAPTCHA (mặc định 6)
     * @param mode 'easy' = chỉ chữ in hoa + số dễ đọc | 'hard' = chữ hoa + thường + số | 'numeric' = chỉ số
     * @returns Mã CAPTCHA
     */
    static generate(length: number = 6, mode: 'easy' | 'hard' | 'numeric' = 'easy'): string {
      if (length < 4 || length > 10) {
        throw new RangeError('length phải từ 4 đến 10');
      }

      const chars = mode === 'numeric'
        ? this.CHARS_NUMERIC
        : mode === 'hard'
          ? this.CHARS_HARD
          : this.CHARS_EASY;

      let captcha = '';
      for (let i = 0; i < length; i++) {
        captcha += chars[ this.randomInt(chars.length) ];
      }

      return captcha;
    }

    /**
     * Tạo CAPTCHA toán học đơn giản
     * @returns Object chứa câu hỏi và đáp án
     */
    static generateMath(): { question: string; answer: number } {
      const operations = [ '+', '-', '*' ];
      const operation = operations[ this.randomInt(operations.length) ];

      let num1: number, num2: number, answer: number;

      switch (operation) {
        case '+':
          num1 = this.randomInt(50) + 1;
          num2 = this.randomInt(50) + 1;
          answer = num1 + num2;
          break;
        case '-':
          num1 = this.randomInt(50) + 20; // Đảm bảo kết quả dương
          num2 = this.randomInt(num1);
          answer = num1 - num2;
          break;
        case '*':
          num1 = this.randomInt(10) + 1;
          num2 = this.randomInt(10) + 1;
          answer = num1 * num2;
          break;
        default:
          num1 = 1;
          num2 = 1;
          answer = 2;
      }

      return {
        question: `${num1} ${operation} ${num2} = ?`,
        answer: answer
      };
    }

    /**
     * Tạo CAPTCHA dạng chữ (text-based với nhiễu)
     * @param text Text gốc
     * @returns Text với ký tự nhiễu xen kẽ
     */
    static generateWithNoise(text: string): string {
      const noise = '.,;:-_~`';
      let result = '';

      for (let i = 0; i < text.length; i++) {
        result += text[ i ];
        // Thêm nhiễu ngẫu nhiên (50% cơ hội)
        if (Math.random() > 0.5) {
          result += noise[ this.randomInt(noise.length) ];
        }
      }

      return result;
    }

    /**
     * Kiểm tra CAPTCHA có hợp lệ không (so sánh PHÂN BIỆT hoa/thường)
     * @param input Giá trị user nhập
     * @param expected Giá trị CAPTCHA đúng
     * @param caseSensitive Có phân biệt hoa/thường không (mặc định: true)
     * @returns true nếu khớp
     */
    static validate(input: string, expected: string, caseSensitive: boolean = true): boolean {
      const trimmedInput = input.trim();
      const trimmedExpected = expected.trim();

      if (caseSensitive) {
        return trimmedInput === trimmedExpected;
      } else {
        return trimmedInput.toLowerCase() === trimmedExpected.toLowerCase();
      }
    }

    /**
     * Tạo số ngẫu nhiên từ 0 đến max-1
     */
    private static randomInt(max: number): number {
      return Math.floor(Math.random() * max);
    }
  };

  /** Tạo số ngẫu nhiên **/
  static Number = class {
    static generateRandomNumber(
      prefix: string,
      length: number = 1,
      zero: boolean = true,
      secure: boolean = false
    ): string {
      if (length <= 0 || length > 9) {
        throw new RangeError('length phải từ 1 đến 9');
      }

      const min = zero ? 0 : Math.pow(10, length - 1);
      const max = Math.pow(10, length) - 1;

      let number: number;

      if (secure) {
        // Dùng Web Crypto API thay vì NodeJS crypto
        number = this.secureRandomInt(min, max + 1);
      } else {
        number = Math.floor(Math.random() * (max - min + 1)) + min;
      }

      return `${prefix}${number.toString().padStart(length, '0')}`;
    }

    /**
     * Tạo số ngẫu nhiên bảo mật bằng Web Crypto API
     */
    private static secureRandomInt(min: number, max: number): number {
      const range = max - min;
      if (range <= 0) throw new Error("Invalid range");

      const maxUint32 = 0xffffffff;
      const randArray = new Uint32Array(1);
      let randomValue: number;

      do {
        window.crypto.getRandomValues(randArray);
        randomValue = randArray[ 0 ] / (maxUint32 + 1);
      } while (randomValue >= 1);

      return min + Math.floor(randomValue * range);
    }
  };

  constructor(c?: Generators) {
    if (c !== undefined && c !== null) {
      Object.assign(this, c);
    }
  }
}

// src/app/shared/utils/security-utils.service.ts
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SecurityUtilsService {
  // --- Password constants & pattern (tương đương C#) ---
  private static readonly LowerChars = 'abcdefghijklmnopqrstuvwxyz';
  private static readonly UpperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  private static readonly Digits = '0123456789';
  private static readonly Special = '!@#$%^&*()_+[]{}|;:,.<>?`~-=\\/';
  private static readonly AllChars =
    SecurityUtilsService.LowerChars +
    SecurityUtilsService.UpperChars +
    SecurityUtilsService.Digits +
    SecurityUtilsService.Special;

  // JS RegExp tương đương: >=1 thường, >=1 HOA, >=1 số, >=1 ký tự đặc biệt, không whitespace, tối thiểu 8
  private static readonly Pattern = new RegExp(
    '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^\\w\\s])[^\\s]{8,}$'
  );

  /** Tạo mật khẩu ngẫu nhiên an toàn (Crypto) */
  generatePassword(length: number, excludedChars?: string | null): string {
    if (length < 8) throw new Error('Length must be at least 8.');

    let available = SecurityUtilsService.AllChars;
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
      parts.push(pick(SecurityUtilsService.LowerChars));
      parts.push(pick(SecurityUtilsService.UpperChars));
      parts.push(pick(SecurityUtilsService.Digits));
      parts.push(pick(SecurityUtilsService.Special));

      // điền phần còn lại
      while (parts.length < length) {
        parts.push(pick(available));
      }

      // shuffle Fisher-Yates bằng crypto
      const password = this.shuffle(parts).join('');

      if (SecurityUtilsService.Pattern.test(password)) {
        return password; // trả về chuỗi đã shuffle (fixed so với C#)
      }
    }

    throw new Error('Failed to generate valid password after multiple attempts.');
  }

  /** Kiểm tra độ mạnh mật khẩu theo pattern */
  validatePassword(password: string | null | undefined): boolean {
    return !!password && SecurityUtilsService.Pattern.test(password);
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
