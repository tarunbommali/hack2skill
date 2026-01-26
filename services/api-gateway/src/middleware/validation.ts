import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { ValidationError } from '@mandi-platform/shared';

export const validateRequest = (schema: {
  body?: z.ZodSchema;
  query?: z.ZodSchema;
  params?: z.ZodSchema;
}) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schema.body) {
        req.body = schema.body.parse(req.body);
      }
      
      if (schema.query) {
        req.query = schema.query.parse(req.query) as any;
      }
      
      if (schema.params) {
        req.params = schema.params.parse(req.params) as any;
      }
      
      next();
    } catch (error: any) {
      if (error instanceof z.ZodError) {
        const firstError = error.issues[0];
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: {
            field: firstError.path.join('.'),
            message: firstError.message,
            code: firstError.code
          }
        });
      }
      
      if (error instanceof ValidationError) {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: {
            field: error.field,
            message: error.message,
            code: error.code
          }
        });
      }
      
      next(error);
    }
  };
};