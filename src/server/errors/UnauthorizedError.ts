export const UnauthorizedErrorKeys = Object.freeze({
  InvalidSignature: 'InvalidSignature',
});

const UnauthorizedErrorData = {
  InvalidSignature: {
    errorCode: 5000,
    message: 'Invalid signature',
  },
};

type UnauthorizedErrorType = keyof typeof UnauthorizedErrorData;
export class UnauthorizedError extends Error {
  public errorCode: number;
  public message: string;
  public statusCode: number;
  public body: any;

  constructor(errorKey: UnauthorizedErrorType, username?: string, customMessage?: string) {
    const errorData = UnauthorizedErrorData[errorKey];
    const message = customMessage || errorData.message;

    super(message);
    this.body = {
      username: username,
      name: 'UnauthorizedError',
      errorCode: errorData.errorCode,
      statusCode: 401,
      message: message,
    };
  }
}
