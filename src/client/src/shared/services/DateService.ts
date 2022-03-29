export default class DateService {
  private static monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  public static formatDate(date: Date | string | null): string {
    if (!date) return '';

    const d = date instanceof Date ? date : new Date(date);

    return `${DateService.monthNames[d.getUTCMonth()]} ${d.getUTCDate()}`;
  }

  public static formatTime(date: Date | string | null): string {
    if (!date) return '';

    const d = date instanceof Date ? date : new Date(date);

    return `${DateService.zeroFormatter(d.getUTCHours())}:${DateService.zeroFormatter(d.getUTCMinutes())}`;
  }

  public static formatDateWithYear(date: Date | string | null): string {
    if (!date) return '';

    const d = date instanceof Date ? date : new Date(date);

    return `${DateService.formatDate(date)}, ${d.getUTCFullYear()}`;
  }

  public static formatDateAndTime(date: Date | string | null): string {
    if (!date) return '';

    const d = date instanceof Date ? date : new Date(date);

    return `${DateService.formatDate(d)}, ${DateService.formatTime(d)}`;
  }

  private static zeroFormatter(time: number): string {
    return time < 10 ? `0${time}` : time.toString();
  }
}
