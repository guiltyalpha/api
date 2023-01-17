export class BadRequestError extends Error {
  body: {
    errorCode: number;
  };
  constructor(errorCode: number, message: string) {
    super(message);
    this.body = {
      errorCode,
    };
    // because we are extending a built-in class
    Object.setPrototypeOf(this, BadRequestError.prototype);
  }
}
