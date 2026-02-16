import { Request, Response, NextFunction } from 'express'
import { ZodError, ZodSchema } from 'zod'
import mongoose from 'mongoose'
import { ValidationError, AppError } from '../utils/errors'

export const validate = (schema: ZodSchema) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      })
      next()
    } catch (error) {
      if (error instanceof ZodError) {
        return next(new ValidationError(error.issues.map(issue => ({
          path: issue.path.map(p => p.toString()),
          message: issue.message
        }))))
      }
      next(error)
    }
  }
}

export const validateObjectId = (paramNames: string | string[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    const names = Array.isArray(paramNames) ? paramNames : [paramNames]
    
    for (const name of names) {
      const id = req.params[name]
      if (id && !mongoose.Types.ObjectId.isValid(id)) {
        return next(new AppError(400, `Invalid ID format for parameter: ${name}`))
      }
    }
    
    next()
  }
}
