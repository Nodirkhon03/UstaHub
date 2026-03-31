import { ZodError } from 'zod';

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function getErrorResponse(error: unknown) {
  if (error instanceof AppError) {
    return {
      statusCode: error.statusCode,
      body: { error: error.message },
    };
  }

  if (error instanceof ZodError) {
    return {
      statusCode: 400,
      body: {
        error: 'Validation failed',
        details: error.flatten(),
      },
    };
  }

  console.error(error);

  return {
    statusCode: 500,
    body: { error: 'Internal server error' },
  };
}

