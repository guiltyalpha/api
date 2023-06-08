export class DiscordRefreshTokenError extends Error {
  constructor() {
    const message = `discord refresh token error`;
    super(message);
    // because we are extending a built-in class
    Object.setPrototypeOf(this, DiscordRefreshTokenError.prototype);
  }
}
