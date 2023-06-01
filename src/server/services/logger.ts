import { pino } from 'pino';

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

  const logWrapper = (logger: pino.Logger, originalLogMethod: (...args: any[]) => void) => {
    return function logWrapper(...args: any[]) {
      // console.log('Custom console.log: log.info called with args:'); // should be changed to datadog
      originalLogMethod.apply(logger, args);
    };
  };

  const loggerInstance = pinoLogger.child({
    path: pathToFile,
  });

  loggerInstance.info = logWrapper(loggerInstance, loggerInstance.info);

  return loggerInstance;
};

export const errorToLoggerProps = (error: Error, obj?: Record<string, any>) => {
  // datadog should be called here
  Object.assign({ error: pino.stdSerializers.err(error) }, obj);
};
