import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'truncate',
})
export class TruncatePipe implements PipeTransform {
  transform(value: string | undefined | null, limit = 80, trail = '...', fromEnd = false): string {
    if (!value) return '';
    const cleanValue = value.replace(/\s+/g, ' ').trim();
    if (cleanValue.length <= limit) return cleanValue;
    
    return fromEnd
      ? trail + cleanValue.slice(-limit).trim()
      : cleanValue.substring(0, limit).trim() + trail;
  }
}
