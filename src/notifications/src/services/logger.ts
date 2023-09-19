import { createLogger, format, transports } from 'winston';
import { getNamespace } from 'cls-hooked';
import { pino } from 'pino';
import { NotificationsConfig } from '../config';

export namespace NotificationsLogger {
  const { DATADOG_API_KEY, DATADOG_SERVICE_NAME } = NotificationsConfig.getConfig();
  export class Logger {
    private logger: any;

    constructor() {
      const httpTransportOptions = {
        host: 'http-intake.logs.datadoghq.eu',
        path: `/api/v2/logs?dd-api-key=${DATADOG_API_KEY}&ddsource=nodejs&service=${DATADOG_SERVICE_NAME}`,
        ssl: true,
      };

      this.logger = createLogger({
        level: 'info',
        format: format.combine(format.timestamp(), format.json()),
        transports: [new transports.Http(httpTransportOptions)],
      });
    }

    maskObjectValues(obj: Record<string, any>, maskChar = '*', recursionDepth = 1): Record<string, any> {
      const maskedObj: Record<string, any> = {};
      const keysToMask = ['password', 'confirmToken', 'token', 'emailToken'];

      for (const key in obj) {
        const value = obj[key];

        if (keysToMask.includes(key)) {
          maskedObj[key] = maskChar.repeat(8);
        } else if (typeof value === 'object' && value !== null && recursionDepth < 10) {
          maskedObj[key] = this.maskObjectValues(value, maskChar, recursionDepth + 1);
        } else {
          maskedObj[key] = value;
        }
      }

      return maskedObj;
    }

    info(req, additionalData?): void {
      if (additionalData) {
        additionalData = this.maskObjectValues(additionalData);
      }
      const session = getNamespace('cls-session');
      const logTraceId = session.get('logTraceId');
      const message = {
        logTraceId,
        request: {
          method: req.method,
          url: req.originalUrl,
          query: JSON.stringify(req.query, null, 2),
          body: JSON.stringify(this.maskObjectValues(req.body)),
          params: JSON.stringify(req.params, null, 2),
          userAgent: req.headers ? req.headers['user-agent'] : undefined,
          remoteAddress: req.ip,
        },
        investorId: req.investorId,
        ...additionalData,
      };

      console.log(message);
      this.logger.info(`request: ${req.originalUrl}`, message);
    }

    error(req, additionalData?): void {
      if (additionalData) {
        additionalData = this.maskObjectValues(additionalData);
      }
      const session = getNamespace('cls-session');
      const logTraceId = session.get('logTraceId');
      const message = {
        logTraceId,
        request: {
          method: req.method,
          url: req.originalUrl,
          query: JSON.stringify(req.query, null, 2),
          body: JSON.stringify(req.body, null, 2),
          params: JSON.stringify(req.params, null, 2),
          userAgent: req.headers ? req.headers['user-agent'] : undefined,
          remoteAddress: req.ip,
        },
        investorId: req.investorId,
        ...additionalData,
      };

      console.log(message);
      this.logger.error(`error: ${req.originalUrl}`, message);
    }

    warn(req, additionalData?): void {
      if (additionalData) {
        additionalData = this.maskObjectValues(additionalData);
      }
      const session = getNamespace('cls-session');
      const logTraceId = session.get('logTraceId');
      const message = {
        logTraceId,
        request: {
          method: req.method,
          url: req.originalUrl,
          query: JSON.stringify(req.query, null, 2),
          body: JSON.stringify(req.body, null, 2),
          params: JSON.stringify(req.params, null, 2),
          userAgent: req.headers ? req.headers['user-agent'] : undefined,
          remoteAddress: req.ip,
        },
        investorId: req.investorId,
        ...additionalData,
      };

      console.log(message);
      this.logger.warn(`error: ${req.originalUrl}`, message);
    }
  }

  const pinoLogger = pino({
    level: process.env.ENV === 'local' ? 'debug' : 'trace',
    enabled: !(process.env.NO_LOGS === 'true'),
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true, // --colorize
        crlf: true, // --crlf
        levelFirst: true, // --levelFirst
        timestampKey: 'time', // --timestampKey
        translateTime: 'yyyy-mm-dd HH:MM:ss', // --translateTime
        ignore: 'pid,hostname', // --ignore
      },
    },
  });

  export const logger = (name = ''): pino.Logger => {
    const pathToFile = name ? name.replace(/.+\/src/, '').replace(/.(js|ts)$/, '') : '';

    const logWrapper = (logger: pino.Logger, originalLogMethod: (...args: any[]) => void, dataDogType = 'info') => {
      return function logWrapper(...args: any[]) {
        const dataDogLogger = new Logger();
        if (dataDogType === 'info') {
          dataDogLogger.info({ originalUrl: 'pino-info-log' }, { args });
        } else {
          dataDogLogger.warn({ originalUrl: 'pino-error-log' }, { args });
        }
        originalLogMethod.apply(logger, args);
      };
    };

    const loggerInstance = pinoLogger.child({
      path: pathToFile,
    });

    loggerInstance.info = logWrapper(loggerInstance, loggerInstance.info, 'info');
    loggerInstance.error = logWrapper(loggerInstance, loggerInstance.error, 'error');
    loggerInstance.fatal = logWrapper(loggerInstance, loggerInstance.fatal, 'error');

    return loggerInstance;
  };

  export const errorToLoggerProps = (error: Error, obj?: Record<string, any>) => {
    Object.assign({ error: pino.stdSerializers.err(error) }, obj);
  };
}
