export default class LoggerService {
  private static readonly logger = console;

  public static log(message?: any, ...optionalParams: any[]): void {
    LoggerService.logger.log(message, ...optionalParams);
  }

  public static warn(message?: any, ...optionalParams: any[]): void {
    LoggerService.logger.warn(message, ...optionalParams);
  }

  public static error(message?: any, ...optionalParams: any[]): void {
    LoggerService.logger.error(message, ...optionalParams);
  }
}
