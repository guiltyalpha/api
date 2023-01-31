export class SocialConnectionError extends Error {
  username: string;
  constructor(message: string, username: string) {
    super(message);
    this.username = username;
    // because we are extending a built-in class
    Object.setPrototypeOf(this, SocialConnectionError.prototype);
  }
}
