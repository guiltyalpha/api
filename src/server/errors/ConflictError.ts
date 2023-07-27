export const ConflictErrorKeys = Object.freeze({
  AccountAlreadyExists: 'AccountAlreadyExists',
  TokenAlreadyExists: 'TokenAlreadyExists',
});

const ConflictErrorData = {
  AccountAlreadyExists: {
    errorCode: 4000,
    message: 'Account already in use',
  },
  TokenAlreadyExists: {
    errorCode: 4001,
    message: 'Token already in use',
  },
};

type ConflictErrorType = keyof typeof ConflictErrorData;
export class ConflictError extends Error {
  public errorCode: number;
  public message: string;
  public statusCode: number;
  public body: any;

  constructor(errorKey: ConflictErrorType, username?: string, customMessage?: string) {
    const errorData = ConflictErrorData[errorKey];
    const message = customMessage || errorData.message;

    super(message);
    this.body = {
      username: username,
      name: 'ConflictError',
      errorCode: errorData.errorCode,
      statusCode: 409,
      message: message,
    };
  }
}
