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

// public HierarchyStatisticPropagate(root?: any, level?: any, field?: string, subFields?: string[], targetField?: string, propagateField: boolean = true): void {
  //   if (!root || !field || !targetField) return;

  //   const entityForLocal = level || root;

  //   // Helper: Tính tổng từ children sử dụng Statistics
  //   const calculateSumFromChildren = (currentEntity: any, sumField: string): number => {
  //     if (!currentEntity.InverseParent?.length) return 0;

  //     const childrenData = currentEntity.InverseParent.map((child: any) => child[ sumField ] || 0);
  //     const statistics = new Statistics({ Count: childrenData.length, Sum: childrenData.reduce((sum, value) => sum + value, 0) });

  //     return statistics.Sum || 0;
  //   };

  //   // Bước 1: Tính tổng level cho level
  //   if (subFields?.length) {
  //     const levelValues = subFields.map(subField => entityForLocal[ subField ] || 0);
  //     const statistics = new Statistics({ Count: levelValues.length, Sum: levelValues.reduce((sum, value) => sum + value, 0) });

  //     entityForLocal[ targetField ] = statistics.Sum || 0;

  //     // Warning nếu level không nằm trong hierarchy của root
  //     if (level && level !== root && !this.isHierarchyOf(level, root)) {
  //       console.warn('⚠️ level không nằm trong hierarchy của root!');
  //     }
  //   }

  //   // Bước 2: Propagate lên parent hierarchy từ root
  //   let current = root;

  //   while (current) {
  //     // Propagate field đơn lẻ nếu được yêu cầu VÀ field khác targetField
  //     if (propagateField && field !== targetField) {
  //       current[ field ] = calculateSumFromChildren(current, field);
  //     }

  //     // Luôn propagate targetField
  //     current[ targetField ] = calculateSumFromChildren(current, targetField);

  //     current = current.ParentRef;
  //   }
  // }
  // public HierarchyStatisticParent(entity?: any, field?: string, subFields?: string[], targetField?: string): void {
  //   if (!entity || !field || !targetField) return;

  //   // Helper: Tính tổng một field từ tất cả children sử dụng Statistics
  //   const calculateSumFromChildren = (currentEntity: any, sumField: string): number => {
  //     if (!currentEntity.InverseParent?.length) return 0;

  //     const childrenData = currentEntity.InverseParent.map((child: any) => child[ sumField ] || 0);
  //     const statistics = new Statistics({ Count: childrenData.length, Sum: childrenData.reduce((sum, value) => sum + value, 0) });

  //     return statistics.Sum || 0;
  //   };

  //   // Bước 1: Cập nhật field hiện tại cho entity từ children
  //   entity[ field ] = calculateSumFromChildren(entity, field);

  //   // Bước 2: Nếu field là subfield và khác targetField, cập nhật targetField
  //   if (subFields?.includes(field) && field !== targetField) {
  //     entity[ targetField ] = calculateSumFromChildren(entity, targetField);
  //   }

  //   // Bước 3: Propagate lên tất cả parent levels
  //   let current = entity.ParentRef;
  //   while (current) {
  //     current[ field ] = calculateSumFromChildren(current, field);

  //     if (subFields?.includes(field) && field !== targetField) {
  //       current[ targetField ] = calculateSumFromChildren(current, targetField);
  //     }

  //     current = current.ParentRef;
  //   }
  // }
  // public HierarchyStatisticEntity(entity?: any, field?: string, subFields?: string[], targetField?: string): void {
  //   if (!entity || !subFields?.length || !targetField) return;

  //   // Skip nếu đang thay đổi chính targetField (tránh loop)
  //   if (field === targetField) return;

  //   // Tính tổng từ các subfields sử dụng Statistics
  //   const values = subFields.map(subField => entity[ subField ] || 0);
  //   const statistics = new Statistics({ Count: values.length, Sum: values.reduce((sum, value) => sum + value, 0) });

  //   entity[ targetField ] = statistics.Sum || 0;
  // }
  // private isHierarchyOf(level?: any, root?: any): boolean {
  //   if (!level || !root) return false;

  //   let current = level.ParentRef;
  //   while (current) {
  //     if (current === root) return true;
  //     current = current.ParentRef;
  //   }

  //   return false;
  // }
