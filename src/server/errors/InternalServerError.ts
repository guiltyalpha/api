export class InternalServerError extends Error {
  public readonly statusCode: number;
  constructor(message: string) {
    super(message);

    this.name = 'InternalServerError';
    this.statusCode = 500;
  }
}
