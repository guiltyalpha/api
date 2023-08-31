import { createLogger, format, transports } from 'winston';
import { getNamespace } from 'cls-hooked';

export class Logger {
  private logger: any;

  constructor() {
    const httpTransportOptions = {
      host: 'http-intake.logs.datadoghq.eu',
      path: `/api/v2/logs?dd-api-key=${process.env.DATADOG_API_KEY}&ddsource=nodejs&service=${process.env.DATADOG_SERVICE_NAME}`,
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
