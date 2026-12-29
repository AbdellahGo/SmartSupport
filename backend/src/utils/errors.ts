export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export const TICKET_NOT_FOUND_CODE = 'TICKET_NOT_FOUND';
export const TICKET_NOT_FOUND_MESSAGE =
  "Ce ticket est introuvable ou vous n'y avez pas accès.";

export function createTicketNotFoundError(): AppError {
  return new AppError(404, TICKET_NOT_FOUND_CODE, TICKET_NOT_FOUND_MESSAGE);
}

export function createBadRequestError(code: string, message: string): AppError {
  return new AppError(400, code, message);
}

export function createUnauthorizedError(code: string, message: string): AppError {
  return new AppError(401, code, message);
}

export function createForbiddenError(code: string, message: string): AppError {
  return new AppError(403, code, message);
}

export function createNotFoundError(code: string, message: string): AppError {
  return new AppError(404, code, message);
}

export function createConflictError(code: string, message: string): AppError {
  return new AppError(409, code, message);
}

export function createServiceUnavailableError(code: string, message: string): AppError {
  return new AppError(503, code, message);
}
