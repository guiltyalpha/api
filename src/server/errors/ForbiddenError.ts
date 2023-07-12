interface ForbiddenErrorData {
  [key: string]: {
    errorCode: number;
    message: string;
  };
}

const forbiddenErrorData: ForbiddenErrorData = {
  InvalidToken: {
    errorCode: 1001,
    message: 'Invalid access token',
  },
  ExpiredToken: {
    errorCode: 1002,
    message: 'Expired access token',
  },
  InsufficientPermissions: {
    errorCode: 1003,
    message: 'Insufficient permissions',
  },
};

export class ForbiddenError extends Error {
  public errorCode: number;
  public message: string;
  public statusCode: number;

  constructor(errorKey: keyof ForbiddenErrorData, customMessage?: string) {
    const errorData = forbiddenErrorData[errorKey];
    const message = customMessage || errorData.message;

    super(message);
    this.name = 'ForbiddenError';
    this.errorCode = errorData.errorCode;
    this.statusCode = 403;
    this.message = message;
  }
}
