export class DataEntity {
    Name: string;
    Data: any;
    Length: number;
    Extension: string;

    // tslint:disable-next-line:no-shadowed-variable
    constructor(DataEntity?: any) {
        if (DataEntity == null) {
            this.Name = '';
            this.Data = null;
            this.Length = null;
            this.Extension = null;
        } else {
            this.Name = DataEntity.Name;
            this.Data = DataEntity.Data;
            this.Length = DataEntity.Length;
            this.Extension = DataEntity.Extension;
        }
    }

    GetKB(): number {
        const Result = Math.round(this.Length / 1024);
        return isNaN(Result) ? 0 : Result;
    }

    GetMB(): number {
        const Result = Math.round(this.Length / 1024 / 1024);
        return isNaN(Result) ? 0 : Result;
    }
}
