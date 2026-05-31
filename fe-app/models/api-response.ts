/** Wrapper response chung của mọi API call (.NET ApiResponse) */
export interface ApiResponse<T = any> {
  IsError: boolean;
  Code: number;
  Message: string;
  Data: T | null;
  Count: number;
}
