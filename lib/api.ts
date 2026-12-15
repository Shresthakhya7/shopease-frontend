const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/**
 * Error thrown for any non-2xx response.
 * Carries the HTTP status plus the optional `code` and `details`
 * fields from the server, so the UI can react to specific cases
 * (e.g. INSUFFICIENT_STOCK) instead of parsing message text.
 */
export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(
    message: string,
    status: number,
    code?: string,
    details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const responseText = await response.text();

  let data: any = {};

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    data = { message: responseText || "Invalid server response" };
  }

  if (!response.ok) {
    // 4xx = expected client/business errors (stock, validation, auth),
    // handled in the UI. Only unexpected server errors are logged.
    if (response.status >= 500) {
      console.error("API Error:", {
        endpoint,
        status: response.status,
        response: data,
      });
    }

    throw new ApiError(
      data.message || `Request failed with status ${response.status}`,
      response.status,
      data.code,
      data.details
    );
  }

  return data as T;
}