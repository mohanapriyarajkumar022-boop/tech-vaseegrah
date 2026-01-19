// Custom error classes for better error handling
export class ApplicationError extends Error {
  public statusCode: number;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends ApplicationError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class NotFoundError extends ApplicationError {
  constructor(message: string = 'Resource not found') {
    super(message, 404);
  }
}

export class UnauthorizedError extends ApplicationError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401);
  }
}

export class PaymentRequiredError extends ApplicationError {
  constructor(message: string = 'Payment required') {
    super(message, 402);
  }
}

// Error handling utility
export const handleAsyncError = (fn: Function) => {
  return async (req: Request, res: Response) => {
    try {
      return await fn(req, res);
    } catch (error) {
      console.error('Unhandled error:', error);
      return new Response(
        JSON.stringify({ 
          error: 'Internal server error',
          message: error instanceof Error ? error.message : 'An unknown error occurred'
        }),
        { 
          status: 500,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }
  };
};

// Error response utility
export const errorResponse = (message: string, statusCode: number = 500) => {
  return new Response(
    JSON.stringify({ error: message }),
    { 
      status: statusCode,
      headers: { 'Content-Type': 'application/json' }
    }
  );
};

// Success response utility
export const successResponse = (data: any, statusCode: number = 200) => {
  return new Response(
    JSON.stringify(data),
    { 
      status: statusCode,
      headers: { 'Content-Type': 'application/json' }
    }
  );
};