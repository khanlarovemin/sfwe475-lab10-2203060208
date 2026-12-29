export type ErrorCode = 'INVALID' | 'INVALID_LOGIN' | 'UNAUTHENTICATED' | 'DUPLICATE' | 'NOT_FOUND' | 'BAD_REFERENCE' | 'SERVER_ERROR';

export type ErrorInfo = {
  code: ErrorCode;
  message: string;
  fields?: Record<string, string[] | undefined>;
};

export type Result<T> = { ok: true; data: T } | { ok: false; error: ErrorInfo };
