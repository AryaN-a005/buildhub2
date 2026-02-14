export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
  ) {
    super(message)
    Error.captureStackTrace(this, this.constructor)
  }
}

export interface IValidationError {
  path: string[]
  message: string
}

export class ValidationError extends AppError {
  constructor(public errors: IValidationError[]) {
    const message = errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')
    super(400, message)
  }
}
