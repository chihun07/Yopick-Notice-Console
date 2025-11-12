
export class ApiError extends Error {
  status: number;
  url: string;

  constructor(message: string, status: number, url: string) {
    super(message);
    this.status = status;
    this.url = url;
  }
}

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";
type BaseRequestInit = Omit<RequestInit, "body">;

type RequestOptions = BaseRequestInit & {
  searchParams?: URLSearchParams;
  body?: unknown;
};

export async function request<T>(
  method: HttpMethod,
  path: string,
  { body, ...options }: RequestOptions = {},
): Promise<T> {
  const baseUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL ??
    (() => {
      throw new Error("NEXT_PUBLIC_API_BASE_URL가 설정되지 않았습니다.");
    })();

  const url = buildUrl(baseUrl, path, options.searchParams);
  const response = await fetch(url, {
    ...options,
    method,
    body: body ? JSON.stringify(body) : undefined,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });

  if (!response.ok) {
    const message = await safeParseError(response);
    throw new ApiError(message, response.status, url);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

function buildUrl(base: string, path: string, searchParams?: URLSearchParams) {
  const url = new URL(path, base);
  if (searchParams) url.search = searchParams.toString();
  return url.toString();
}

async function safeParseError(response: Response) {
  try {
    const data = await response.json();
    if (typeof data === "object" && data !== null && "message" in data) {
      return String((data as { message: unknown }).message);
    }
    return JSON.stringify(data);
  } catch {
    return response.statusText || "Unknown error";
  }
}
