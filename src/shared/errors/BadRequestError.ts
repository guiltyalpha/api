export const BadRequestTypes = {
  EmailAlreadyExist: {
    errorCode: 1000,
    message: 'Email already exist',
  },
  TwoFactorAuthAlreadyConnected: {
    errorCode: 1002,
    message: 'two factor auth already connected',
  },
  RetrySendCodeLimit: {
    errorCode: 1003,
    message: 'Retry send code limit',
  },
  CodeIsNotValid: {
    errorCode: 1004,
    message: 'code is not valid',
  },
  TwoFactorRecordNotFound: {
    errorCode: 1005,
    message: '2fa record not found',
  },
  UserHasTwoFactorAuth: {
    errorCode: 1006,
    message: 'user has 2fa',
  },
  UserHasNotTwoFactorAuth: {
    errorCode: 1007,
    message: 'user has not 2fa',
  },
  WrongDeleteToken: {
    errorCode: 1008,
    message: 'wrong delete token',
  },
  WrongRefreshToken: {
    errorCode: 1009,
    message: 'wrong refresh token',
  },
};

export class BadRequestError extends Error {
  body: {
    errorCode: number;
  };
  constructor(errorType: { errorCode: number; message: string }) {
    super(errorType.message);
    this.body = {
      errorCode: errorType.errorCode,
    };
    // because we are extending a built-in class
    Object.setPrototypeOf(this, BadRequestError.prototype);
  }
}
