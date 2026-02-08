export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
  ) {
    super(message)
    Error.captureStackTrace(this, this.constructor)
  }
}

export class ValidationError extends AppError {
  constructor(public errors: any[]) {
    const message = errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ')
    super(400, message)
  }
}
