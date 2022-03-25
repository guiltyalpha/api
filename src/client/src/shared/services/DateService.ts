export default class DateService {
  constructor() {
  }

  public static formatDate(date: Date | null): string {
    if (!date) return "";
    const d = new Date(date);
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    return `${monthNames[d.getMonth()]} ${d.getDay()}, ${d.getFullYear()}`;
  }
}
