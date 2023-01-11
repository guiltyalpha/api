export class BadRequestError extends Error {
  body: {
    errorCode: number;
    message: string;
  };
  constructor(errorCode: number, message: string) {
    super(message);
    this.body = {
      errorCode,
      message,
    };
    // because we are extending a built-in class
    Object.setPrototypeOf(this, BadRequestError.prototype);
  }
}
