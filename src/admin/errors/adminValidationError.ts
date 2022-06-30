import { ValidationError } from 'class-validator';

export class AdminValidationError extends Error {
  statusCode = 400;

  constructor(errors: ValidationError[]) {
    super();
    this.message = this.concatMessage(errors);
  }

  private concatMessage(errors: ValidationError[]) {
    const resultMessage = errors.reduce((anError) => {
      return anError.toString();
    }, '');
    console.log(resultMessage);
    return resultMessage;
  }
}
