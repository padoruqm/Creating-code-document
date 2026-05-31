import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'maskCode'
})
export class MaskCodePipe implements PipeTransform {

  transform(value: string): string {
    if (!value) return '';

    const start = value.slice(0, 3);
    const end = value.slice(-3);

    return `${start}***${end}`;
  }
}
