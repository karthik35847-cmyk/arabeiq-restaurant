import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from '../utils/errors.js';

type Target = 'body' | 'query' | 'params';

export function validate<T>(schema: ZodSchema<T>, target: Target = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const formatted = formatZodError(result.error);
      next(new AppError(400, 'Validation failed. Please review your input.', 'VALIDATION_ERROR', formatted));
      return;
    }
    if (target === 'body') {
      req.body = result.data;
    } else if (target === 'query') {
      req.query = result.data as unknown as Request['query'];
    } else {
      req.params = result.data as unknown as Request['params'];
    }
    next();
  };
}

function formatZodError(err: ZodError) {
  return err.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}
