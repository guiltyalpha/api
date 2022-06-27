export class AuthenticationError extends Error {
  statusCode = 401;

  constructor(message: string) {
    super(message);

    // because we are extending a built-in class
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}
