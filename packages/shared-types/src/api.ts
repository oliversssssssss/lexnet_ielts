export type ApiErrorDetail = {
  field?: string;
  message: string;
};

export type ApiErrorResponse = {
  statusCode: number;
  errorCode: string;
  message: string;
  details?: ApiErrorDetail[];
  path: string;
  timestamp: string;
};
