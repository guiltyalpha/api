import { pino } from 'pino';
import { Logger } from '../helpers';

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
        dataDogLogger.info({ originalUrl: 'pino-info-log' }, { args, pathToFile, logMessage: args[0] });
      } else if (dataDogType === 'warn') {
        dataDogLogger.warn({ originalUrl: 'pino-warn-log' }, { args, pathToFile, logMessage: args[0] });
      } else {
        dataDogLogger.error({ originalUrl: 'pino-error-log' }, { args, pathToFile, logMessage: args[0] });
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
  loggerInstance.warn = logWrapper(loggerInstance, loggerInstance.warn, 'warn');
  loggerInstance.trace = logWrapper(loggerInstance, loggerInstance.trace, 'warn');
  loggerInstance.debug = logWrapper(loggerInstance, loggerInstance.debug, 'warn');

  return loggerInstance;
};

export const errorToLoggerProps = (error: Error, obj?: Record<string, any>) => {
  Object.assign({ error: pino.stdSerializers.err(error) }, obj);
};
