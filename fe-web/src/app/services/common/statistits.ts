import { Entity } from "../entity";

/**
 * Class Statistics với đầy đủ properties và methods
 * - cộng(addition)
 * - trừ(subtraction)
 * - nhân(multiplication)
 * - chia(division)
 * - phân số(fractions)
 * - phần trăm(percent)
 * - hình học(geometry)
 * - đại số(algebra).
 */
export class Statistics {
  // Basic Statistics
  Count?: number;
  Sum?: number;
  Product?: number;
  Subtract?: number;
  Divide?: number;
  Average?: number;
  Min?: number;
  Max?: number;
  Median?: number;

  // Advanced Statistics
  StandardDeviation?: number;
  Variance?: number;
  Range?: number;
  Mode?: any;

  // Quartiles
  Q1?: number; // 25th percentile
  Q3?: number; // 75th percentile

  // Percentiles
  P10?: number;
  P90?: number;
  P95?: number;
  P99?: number;

  // Distinct values
  DistinctCount?: number;
  DistinctValues?: any[];

  // First/Last
  FirstValue?: any;
  LastValue?: any;

  // Grouped data
  GroupedData?: Record<string, any>;

  // Nested statistics (cho đa cấp)
  nested?: Statistics | Statistics[] | Record<string, Statistics>;

  // Custom fields
  [ Key: string ]: any;

  // ParentRef
  ParentRef?: Entity;

  constructor(c?: Partial<Statistics>) {
    if (c !== undefined && c !== null) {
      Object.assign(this, c);
    }
  }

  /**
   * Tạo Statistics từ raw data với TypedBuilder (hỗ trợ Iterable<T>).
   */
  static from<T>(
    data: Iterable<T>,
    configureFn: (builder: TypedBuilder<T, Statistics>) => TypedBuilder<T, Statistics>
  ): Statistics {
    const builder = new TypedBuilder<T, Statistics>(data, new Statistics());
    const configuredBuilder = configureFn(builder);
    return configuredBuilder.Execute();
  }

  /**
   * Tạo Statistics async từ AsyncIterable<T>
   */
  static async fromAsync<T>(
    asyncData: AsyncIterable<T>,
    configureFn: (builder: TypedBuilder<T, Statistics>) => TypedBuilder<T, Statistics>
  ): Promise<Statistics> {
    const builder = new TypedBuilder<T, Statistics>(undefined, new Statistics(), asyncData);
    const configuredBuilder = configureFn(builder);
    return await configuredBuilder.ExecuteAsync();
  }

  /**
   * Merge nhiều Statistics objects (shallow merge).
   * Sau khi merge, nếu có conflict thì giá trị cuối cùng ghi đè.
   */
  static merge(...stats: Statistics[]): Statistics {
    const merged = new Statistics();
    for (const stat of stats) {
      if (!stat) continue;
      Object.assign(merged, stat);
    }
    return merged;
  }

  /**
   * Clone (deep-ish clone bằng JSON để tránh tham chiếu)
   * (Lưu ý: phương pháp này không giữ function/Map/Date chính xác).
   */
  clone(): Statistics {
    try {
      return new Statistics(JSON.parse(JSON.stringify(this)));
    } catch {
      // fallback shallow copy
      return new Statistics({ ...(this as any) });
    }
  }

  /**
   * Convert to JSON
   */
  toJSON(): any {
    return { ...this };
  }

  /**
   * Get all numeric properties
   */
  getNumericProperties(): Record<string, number> {
    const result: Record<string, number> = {};
    Object.keys(this).forEach(key => {
      const val = (this as any)[ key ];
      if (typeof val === 'number' && !isNaN(val)) {
        result[ key ] = val;
      }
    });
    return result;
  }

  /**
   * Check if statistics is empty (tức tất cả property undefined/null)
   */
  isEmpty(): boolean {
    for (const k of Object.keys(this)) {
      const v = (this as any)[ k ];
      if (v !== undefined && v !== null) return false;
    }
    return true;
  }

  /**
   * Get summary as string (dùng tên property PascalCase như đã định nghĩa)
   */
  getSummary(): string {
    const lines: string[] = [];
    if (typeof this.Count === 'number') lines.push(`Count: ${this.Count}`);
    if (typeof this.Average === 'number') lines.push(`Average: ${this.Average.toFixed(2)}`);
    if (typeof this.Min === 'number') lines.push(`Min: ${this.Min}`);
    if (typeof this.Max === 'number') lines.push(`Max: ${this.Max}`);
    if (typeof this.Median === 'number') lines.push(`Median: ${this.Median}`);
    return lines.join('\n');
  }
}

/* ------------------- Engine + TypedBuilder ------------------- */

export class Engine {
  /** Tạo builder cho TResult (sync data) */
  static For<T, TResult extends Record<string, any>>(
    data: Iterable<T>,
    instance?: TResult
  ) {
    return new TypedBuilder<T, TResult>(data, instance);
  }

  /** Tạo builder cho TResult (async data) */
  static ForAsync<T, TResult extends Record<string, any>>(
    asyncData: AsyncIterable<T>,
    instance?: TResult
  ) {
    return new TypedBuilder<T, TResult>(undefined, instance, asyncData);
  }
}

type Operation<T> = (items: T[]) => any;

export class TypedBuilder<T, TResult extends Record<string, any>> {
  private data?: Iterable<T>;
  private asyncData?: AsyncIterable<T>;
  private readonly isAsync: boolean;
  private readonly resultInstance: TResult;
  private readonly operations = new Map<keyof TResult, Operation<T>>();

  constructor(
    data?: Iterable<T>,
    instance?: TResult,
    asyncData?: AsyncIterable<T>
  ) {
    if (!data && !asyncData) {
      throw new Error('Either data or asyncData must be provided.');
    }
    this.data = data;
    this.asyncData = asyncData;
    this.isAsync = !!asyncData;
    this.resultInstance = (instance ?? ({} as TResult));
  }

  /**
 * Reset tất cả numeric properties về 0
 */
  ResetNumericProperties<TResult extends Record<string, any>>(
    instance: TResult,
    properties: Array<keyof TResult>
  ): TResult {
    for (const prop of properties) {
      (instance as any)[ prop ] = 0;
    }
    return instance;
  }

  /**
   * Reset properties về giá trị mặc định
   */
  ResetProperties<TResult extends Record<string, any>>(
    instance: TResult,
    defaults: Partial<TResult>
  ): TResult {
    Object.assign(instance, defaults);
    return instance;
  }

  /**
 * Tự động reset tất cả numeric properties về 0
 */
  AutoResetNumericProperties(): this {
    const numericProps = Object.keys(this.resultInstance).filter(key => {
      const value = (this.resultInstance as any)[ key ];
      return typeof value === 'number' || value === null || value === undefined;
    });

    for (const prop of numericProps) {
      this.operations.set(prop as keyof TResult, () => 0);
    }

    return this;
  }

  /**
 * Reset properties về giá trị cố định
 */
  ResetTo<K extends keyof TResult>(property: K, value: any): this {
    this.operations.set(property, () => value);
    return this;
  }

  /** Reset property về giá trị mặc định (undefined) */
  Reset<K extends keyof TResult>(property: K): this {
    this.operations.set(property, () => undefined);
    return this;
  }

  /** Đếm số phần tử thỏa predicate */
  Count<K extends keyof TResult>(
    property: K,
    predicate?: (t: T) => boolean
  ): this {
    this.operations.set(property, items =>
      predicate ? items.filter(predicate).length : items.length
    );
    return this;
  }

  /** Tổng - Tự động xử lý null/undefined */
  Sum<K extends keyof TResult>(
    property: K,
    selector: (t: T) => number | null | undefined,
    predicate?: (t: T) => boolean
  ): this {
    this.operations.set(property, items => {
      const src = predicate ? items.filter(predicate) : items;
      let sum = 0;
      for (const it of src) {
        const value = selector(it);
        if (value != null) {
          sum += value;
        }
      }
      return sum;
    });
    return this;
  }

  /** Tích (bắt đầu từ initial) - Tự động xử lý null/undefined */
  Product<K extends keyof TResult>(
    property: K,
    selector: (t: T) => number | null | undefined,
    predicate?: (t: T) => boolean,
    initial: number = 1
  ): this {
    this.operations.set(property, items => {
      const src = predicate ? items.filter(predicate) : items;
      if (src.length === 0) return initial;

      let product = initial;
      for (const it of src) {
        const value = selector(it);
        if (value != null) {
          product *= value;
        }
      }
      return product;
    });
    return this;
  }

  /** Hiệu (trừ dần từ phần tử đầu) - Tự động xử lý null/undefined */
  Subtract<K extends keyof TResult>(
    property: K,
    selector: (t: T) => number | null | undefined,
    predicate?: (t: T) => boolean
  ): this {
    this.operations.set(property, items => {
      const src = predicate ? items.filter(predicate) : items;
      if (src.length === 0) return 0;

      // Tìm giá trị đầu tiên không null
      let result: number | null = null;
      let startIndex = 0;

      for (let i = 0; i < src.length; i++) {
        const value = selector(src[ i ]);
        if (value != null) {
          result = value;
          startIndex = i + 1;
          break;
        }
      }

      if (result === null) return 0;

      // Trừ các giá trị còn lại
      for (let i = startIndex; i < src.length; i++) {
        const value = selector(src[ i ]);
        if (value != null) {
          result -= value;
        }
      }

      return result;
    });
    return this;
  }

  /** Thương (chia dần) - Tự động xử lý null/undefined và chia cho 0 */
  Divide<K extends keyof TResult>(
    property: K,
    selector: (t: T) => number | null | undefined,
    predicate?: (t: T) => boolean,
    throwOnZeroDivide: boolean = true
  ): this {
    this.operations.set(property, items => {
      const src = predicate ? items.filter(predicate) : items;
      if (src.length === 0) return 0;

      // Tìm giá trị đầu tiên không null
      let result: number | null = null;
      let startIndex = 0;

      for (let i = 0; i < src.length; i++) {
        const value = selector(src[ i ]);
        if (value != null) {
          result = value;
          startIndex = i + 1;
          break;
        }
      }

      if (result === null) return 0;

      // Chia cho các giá trị còn lại
      for (let i = startIndex; i < src.length; i++) {
        const value = selector(src[ i ]);
        if (value != null) {
          if (value === 0) {
            if (throwOnZeroDivide) {
              throw new Error('Division by zero.');
            }
            continue; // Bỏ qua nếu không throw
          }
          result /= value;
        }
      }

      return result;
    });
    return this;
  }

  /** Trung bình - Tự động xử lý null/undefined */
  Average<K extends keyof TResult>(
    property: K,
    selector: (t: T) => number | null | undefined,
    predicate?: (t: T) => boolean
  ): this {
    this.operations.set(property, items => {
      const src = predicate ? items.filter(predicate) : items;
      if (src.length === 0) return 0;

      let sum = 0;
      let count = 0;
      for (const it of src) {
        const value = selector(it);
        if (value != null) {
          sum += value;
          count++;
        }
      }
      return count > 0 ? sum / count : 0;
    });
    return this;
  }

  /** Min - Tự động xử lý null/undefined */
  Min<K extends keyof TResult>(
    property: K,
    selector: (t: T) => number | null | undefined,
    predicate?: (t: T) => boolean
  ): this {
    this.operations.set(property, items => {
      const src = predicate ? items.filter(predicate) : items;
      if (src.length === 0) return 0;

      let m = Number.POSITIVE_INFINITY;
      for (const it of src) {
        const value = selector(it);
        if (value != null) {
          m = Math.min(m, value);
        }
      }
      return m === Number.POSITIVE_INFINITY ? 0 : m;
    });
    return this;
  }

  /** Max - Tự động xử lý null/undefined */
  Max<K extends keyof TResult>(
    property: K,
    selector: (t: T) => number | null | undefined,
    predicate?: (t: T) => boolean
  ): this {
    this.operations.set(property, items => {
      const src = predicate ? items.filter(predicate) : items;
      if (src.length === 0) return 0;

      let m = Number.NEGATIVE_INFINITY;
      for (const it of src) {
        const value = selector(it);
        if (value != null) {
          m = Math.max(m, value);
        }
      }
      return m === Number.NEGATIVE_INFINITY ? 0 : m;
    });
    return this;
  }

  /** Median - Tự động xử lý null/undefined */
  Median<K extends keyof TResult>(
    property: K,
    selector: (t: T) => number | null | undefined,
    predicate?: (t: T) => boolean
  ): this {
    this.operations.set(property, items => {
      const values: number[] = [];
      const src = predicate ? items.filter(predicate) : items;

      for (const it of src) {
        const value = selector(it);
        if (value != null) {
          values.push(value);
        }
      }

      if (values.length === 0) return 0;

      values.sort((a, b) => a - b);
      const n = values.length;
      const mid = Math.floor(n / 2);
      return n % 2 === 0 ? (values[ mid - 1 ] + values[ mid ]) / 2 : values[ mid ];
    });
    return this;
  }

  /** Standard Deviation (population = chia n, sample = chia n-1) */
  StandardDeviation<K extends keyof TResult>(
    property: K,
    selector: (t: T) => number,
    isPopulation: boolean = false,
    predicate?: (t: T) => boolean
  ): this {
    this.operations.set(property, items => {
      const vals = (predicate ? items.filter(predicate) : items).map(selector);
      const n = vals.length;
      const minCount = isPopulation ? 1 : 2;
      if (n < minCount) return 0;
      const mean = vals.reduce((s, v) => s + v, 0) / n;
      const sumSquares = vals.reduce((s, v) => s + Math.pow(v - mean, 2), 0);
      const variance = sumSquares / (isPopulation ? n : (n - 1));
      return Math.sqrt(variance);
    });
    return this;
  }

  /** Variance */
  Variance<K extends keyof TResult>(
    property: K,
    selector: (t: T) => number,
    isPopulation: boolean = false,
    predicate?: (t: T) => boolean
  ): this {
    this.operations.set(property, items => {
      const vals = (predicate ? items.filter(predicate) : items).map(selector);
      const n = vals.length;
      const minCount = isPopulation ? 1 : 2;
      if (n < minCount) return 0;
      const mean = vals.reduce((s, v) => s + v, 0) / n;
      const sumSquares = vals.reduce((s, v) => s + Math.pow(v - mean, 2), 0);
      return sumSquares / (isPopulation ? n : (n - 1));
    });
    return this;
  }

  /** Percentile 0–100 (linear interpolation) */
  Percentile<K extends keyof TResult>(
    property: K,
    selector: (t: T) => number,
    percentile: number,
    predicate?: (t: T) => boolean
  ): this {
    if (percentile < 0 || percentile > 100) {
      throw new Error('Percentile must be between 0 and 100.');
    }
    this.operations.set(property, items => {
      const vals = (predicate ? items.filter(predicate) : items).map(selector).sort((a, b) => a - b);
      if (vals.length === 0) return 0;
      const index = (percentile / 100) * (vals.length - 1);
      const lower = Math.floor(index);
      const upper = Math.ceil(index);
      if (lower === upper) return vals[ lower ];
      const frac = index - lower;
      return vals[ lower ] * (1 - frac) + vals[ upper ] * frac;
    });
    return this;
  }

  /** GroupBy -> Record<K,V> */
  GroupBy<K extends keyof TResult, GK extends string | number | symbol, GV>(
    property: K,
    keySelector: (t: T) => GK,
    aggregator: (group: T[], key: GK) => GV
  ): this {
    this.operations.set(property, items => {
      const map = new Map<GK, T[]>();
      for (const it of items) {
        const k = keySelector(it);
        const g = map.get(k);
        if (g) g.push(it); else map.set(k, [ it ]);
      }
      const result: Record<string | number | symbol, GV> = {};
      for (const [ k, g ] of map.entries()) {
        (result as any)[ k ] = aggregator(g, k);
      }
      return result as Record<GK, GV>;
    });
    return this;
  }

  /** First */
  First<K extends keyof TResult, V>(
    property: K,
    selector: (t: T) => V,
    defaultValue?: V
  ): this {
    this.operations.set(property, items =>
      items.length > 0 ? selector(items[ 0 ]) : (defaultValue as V)
    );
    return this;
  }

  /** Last */
  Last<K extends keyof TResult, V>(
    property: K,
    selector: (t: T) => V,
    defaultValue?: V
  ): this {
    this.operations.set(property, items =>
      items.length > 0 ? selector(items[ items.length - 1 ]) : (defaultValue as V)
    );
    return this;
  }

  /** Distinct */
  Distinct<K extends keyof TResult, V>(
    property: K,
    selector: (t: T) => V
  ): this {
    this.operations.set(property, items => {
      const set = new Set<V>();
      for (const it of items) set.add(selector(it));
      return Array.from(set);
    });
    return this;
  }

  /** DistinctCount */
  DistinctCount<K extends keyof TResult, V>(
    property: K,
    selector: (t: T) => V
  ): this {
    this.operations.set(property, items => {
      const set = new Set<V>();
      for (const it of items) set.add(selector(it));
      return set.size;
    });
    return this;
  }

  /** Mode (giá trị xuất hiện nhiều nhất) */
  Mode<K extends keyof TResult, V>(
    property: K,
    selector: (t: T) => V
  ): this {
    this.operations.set(property, items => {
      if (items.length === 0) return undefined;
      const counts = new Map<V, number>();
      for (const it of items) {
        const v = selector(it);
        counts.set(v, (counts.get(v) ?? 0) + 1);
      }
      let best: V | undefined;
      let bestCount = -1;
      for (const [ v, c ] of counts.entries()) {
        if (c > bestCount) { best = v; bestCount = c; }
      }
      return best as V;
    });
    return this;
  }

  /** Range - Tự động xử lý null/undefined */
  Range<K extends keyof TResult>(
    property: K,
    selector: (t: T) => number | null | undefined
  ): this {
    this.operations.set(property, items => {
      if (items.length === 0) return 0;

      let min = Number.POSITIVE_INFINITY;
      let max = Number.NEGATIVE_INFINITY;

      for (const it of items) {
        const value = selector(it);
        if (value != null) {
          if (value < min) min = value;
          if (value > max) max = value;
        }
      }

      return (max === Number.NEGATIVE_INFINITY || min === Number.POSITIVE_INFINITY)
        ? 0
        : (max - min);
    });
    return this;
  }

  /** Gán giá trị tĩnh */
  AddValue<K extends keyof TResult>(property: K, value: any): this {
    this.operations.set(property, () => value);
    return this;
  }

  /** Custom operation toàn quyền */
  Custom<K extends keyof TResult>(property: K, operation: Operation<T>): this {
    this.operations.set(property, operation);
    return this;
  }

  /** Thực thi (sync) */
  Execute(throwOnError: boolean = true): TResult {
    if (this.isAsync) throw new Error('Use ExecuteAsync for async data.');
    const items = this.materializeSync(this.data!);
    const raw = this.computeAll(items, throwOnError);
    return this.mapToResult(raw, throwOnError);
  }

  /** Thực thi (async) */
  async ExecuteAsync(throwOnError: boolean = true): Promise<TResult> {
    const items = this.isAsync
      ? await this.materializeAsync(this.asyncData!)
      : this.materializeSync(this.data!);
    const raw = this.computeAll(items, throwOnError);
    return this.mapToResult(raw, throwOnError);
  }

  /** ---------- helpers ---------- */

  private materializeSync(iter: Iterable<T>): T[] {
    return Array.isArray(iter) ? iter.slice() : Array.from(iter);
  }

  private async materializeAsync(iter: AsyncIterable<T>): Promise<T[]> {
    const out: T[] = [];
    for await (const x of iter) out.push(x);
    return out;
  }

  private computeAll(items: T[], throwOnError: boolean): Record<string, any> {
    const result: Record<string, any> = {};
    for (const [ key, op ] of this.operations.entries()) {
      try {
        result[ String(key) ] = op(items);
      } catch (e: any) {
        result[ String(key) ] = undefined;
        if (throwOnError) throw new Error(`[Statistics] Error in '${String(key)}': ${e?.message ?? e}`);
      }
    }
    return result;
  }

  private mapToResult(raw: Record<string, any>, throwOnError: boolean): TResult {
    const out = this.resultInstance as TResult;
    for (const k of Object.keys(raw)) {
      try {
        (out as any)[ k ] = raw[ k ];
      } catch (e: any) {
        if (throwOnError) throw new Error(`Failed to map property '${k}': ${e?.message ?? e}`);
      }
    }
    return out;
  }
}
