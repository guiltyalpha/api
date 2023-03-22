export class OriginError extends Error {
  constructor() {
    const message = `The CORS policy for this site does not allow access from the specified Origin.`;
    super(message);
    // because we are extending a built-in class
    Object.setPrototypeOf(this, OriginError.prototype);
  }
}
