export const BadRequestTypes = {
  EmailAlreadyExist: {
    errorCode: 1000,
    message: 'Email already exist',
  },
  CodeIsNotValid: {
    errorCode: 1001,
    message: 'code is not valid',
  },
  TwoFactorAuthAlreadyConnected: {
    errorCode: 1002,
    message: 'two factor auth already connected',
  },
  RetrySendCodeLimit: {
    errorCode: 1003,
    message: 'Retry send code limit',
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
  AlreadyHaveReferrer: {
    errorCode: 1010,
    message: 'already have referrer',
  },
  WrongReferrerCode: {
    errorCode: 1011,
    message: 'wrong referrer code',
  },
  ExpiredReferrerAddingPeriod: {
    errorCode: 1012,
    message: 'expired referrer period',
  },
  WrongWallet: {
    errorCode: 1013,
    message: 'wrong wallet',
  },
  WalletAlreadyUsed: {
    errorCode: 1014,
    message: 'wallet already used',
  },
  AlreadyHaveReferrals: {
    errorCode: 1015,
    message: 'Added referral already have referrals',
  },
  UserAlreadyExist: {
    errorCode: 1016,
    message: 'user already exist',
  },
  UserWithEmailDoesNotExist: {
    errorCode: 1017,
    message: 'user with this email does not exist',
  },
  EmailIsNotValid: {
    errorCode: 1018,
    message: 'email is not valid',
  },
  EmailIsNotVerified: {
    errorCode: 1019,
    message: 'email is not verified',
  },
  PasswordNotMatch: {
    errorCode: 1020,
    message: 'confirmNewPassword does not match',
  },
  ResetCodeIsNotValid: {
    errorCode: 1021,
    message: 'reset password code is not verified',
  },
  UserDoesNotExist: {
    errorCode: 1022,
    message: 'user does not exist',
  },
  PasswordCanNotBeEmpty: {
    errorCode: 1023,
    message: 'password can not be empty',
  },
  NotValidDataProvided: {
    errorCode: 1024,
    message: 'not valid data provided',
  },
  DiscordRefreshToken: {
    errorCode: 1025,
    message: 'discord refresh token error',
  },
  TaskWasNotFound: {
    errorCode: 1025,
    message: 'task was not found',
  },
  NotValidParameter: {
    errorCode: 1026,
    message: 'Wrong Parameter',
  },
};

export class BadRequestError extends Error {
  body: {
    errorCode: number;
    message: string;
  };
  constructor(errorType: { errorCode: number; message: string }) {
    super(errorType.message);
    this.body = {
      errorCode: errorType.errorCode,
      message: errorType.message,
    };
    // because we are extending a built-in class
    Object.setPrototypeOf(this, BadRequestError.prototype);
  }
}
