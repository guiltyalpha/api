import pino, { LoggerOptions, PrettyOptions } from 'pino';

const config: LoggerOptions = {
  level: 'trace',
  enabled: true,
};

export const logger = (name = '', options = { base: null } as LoggerOptions): pino.Logger => {
  let ns = name;
  if (ns) {
    ns = name.replace(/.+\/src/, '').replace(/.(js|ts)$/, '');
  }

  let prettyPrint: boolean | PrettyOptions = false;
  if (process.env.ENV === 'local') {
    prettyPrint = {
      colorize: true,
      levelFirst: true,
      translateTime: true,
    };
  }

  return pino({ ...options, ...config, name: ns, prettyPrint });
};

export const errorToLoggerProps = (error: Error, obj?: Record<string, any>) =>
  Object.assign({ error: pino.stdSerializers.err(error) }, obj);
