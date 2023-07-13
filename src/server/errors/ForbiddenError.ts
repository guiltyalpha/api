export const ForbiddenErrorKeys = Object.freeze({
  TokenExpired: 'TokenExpired',
});

const ForbiddenErrorData = {
  TokenExpired: {
    errorCode: 2000,
    message: 'Access token is expired',
  },
};

type ErrorKeysType = keyof typeof ForbiddenErrorData;
export class ForbiddenError extends Error {
  public errorCode: number;
  public message: string;
  public statusCode: number;
  public body: any;

  constructor(errorKey: ErrorKeysType, customMessage?: string) {
    const errorData = ForbiddenErrorData[errorKey];
    const message = customMessage || errorData.message;

    super(message);
    this.body = {
      name: 'ForbiddenError',
      errorCode: errorData.errorCode,
      statusCode: 403,
      message: message,
    };
  }
}
