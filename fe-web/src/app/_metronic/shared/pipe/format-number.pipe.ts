import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'formatNumber'
})
export class FormatNumberPipe implements PipeTransform {

  transform(value: number | string | null | undefined): string {
    if (value === null || value === undefined || value === '') return '';

    const num = Number(value);
    if (isNaN(num)) return '';

    // // Chuẩn FE hiện tại: , nghìn | . thập phân
    // return new Intl.NumberFormat('en-US').format(num);

    // Chuẩn Việt Nam: . nghìn | , thập phân
    return new Intl.NumberFormat('vi-VN').format(num);
  }
}
