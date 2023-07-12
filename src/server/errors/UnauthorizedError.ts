export class UnauthorizedError extends Error {
  public readonly statusCode: number;

  constructor(message: string) {
    super(message);

    this.name = 'UnauthorizedError';
    this.statusCode = 401;
  }
}
