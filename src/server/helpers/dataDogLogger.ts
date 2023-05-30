import { Request, Response, NextFunction } from 'express';
import { createLogger, format, transports } from 'winston';
import { getConfig } from '../config';

const { DATADOG_API_KEY, DATADOG_SERVICE_NAME } = getConfig();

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

  info(message: string, additionalData?: any): void {
    console.log(message, additionalData);
    this.logger.info(message, additionalData);
  }

  logRequest(req: Request): void {
    this.logger.info('new request', {
      method: req.method,
      url: req.originalUrl,
      query: JSON.stringify(req.query, null, 2),
      body: JSON.stringify(req.body, null, 2),
      params: JSON.stringify(req.params, null, 2),
      userAgent: req.headers['user-agent'],
      remoteAddress: req.ip,
    });
  }
}
