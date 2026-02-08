import { Request, Response, NextFunction } from 'express'
import { AppError, ValidationError } from '../utils/errors'

export { AppError }

export const errorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (err instanceof ValidationError) {
    return res.status(err.statusCode).json({
      message: err.message,
      errors: err.errors,
      status: err.statusCode,
    })
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      message: err.message,
      status: err.statusCode,
    })
  }

  if (err.name === 'ValidationError') {
    console.error('Validation error details:', err.message)
    return res.status(400).json({
      message: err.message || 'Validation error',
      status: 400,
    })
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      message: 'Invalid ID format',
      status: 400,
    })
  }

  console.error('Unhandled error:', {
    name: err.name,
    message: err.message,
    stack: err.stack,
  })
  return res.status(500).json({
    message: 'Internal server error',
    status: 500,
  })
}

export const asyncHandler = (
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>,
) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next)
  }
}
