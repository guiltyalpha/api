export class RateLimitError extends Error {
  constructor(message: string) {
    super(message);
    // because we are extending a built-in class
    Object.setPrototypeOf(this, RateLimitError.prototype);
  }
}
