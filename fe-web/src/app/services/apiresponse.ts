export class ApiResponse {
  IsError: boolean;
  Code: number;
  Message: string;
  Data: any;
  Count: number;
  constructor(entity?: ApiResponse) {
    this.IsError = entity ? entity.IsError : true;
    this.Code = entity.Code;
    this.Message = entity.Message;
    this.Data = entity.Data;
    this.Count = entity.Count;
  }

  Clone(entity?: ApiResponse): ApiResponse {
    return JSON.parse(JSON.stringify(entity));
  }

  Init() {
    // for (const key in this) {
    //   if (this.hasOwnProperty(key) && this[key.toString()] != null) {
    //     this.Errors[key] = this[key.toString()];
    //   }
    // }
  }

  Apply(entity?: ApiResponse) {
  }
}
