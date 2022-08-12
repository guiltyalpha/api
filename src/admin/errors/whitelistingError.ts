export class WhitelistingError extends Error {
  constructor(message: string) {
    super(message);

    // because we are extending a built-in class
    Object.setPrototypeOf(this, WhitelistingError.prototype);
  }
}
