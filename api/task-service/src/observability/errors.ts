export interface ApiErrorBody {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

export function errorBody(error: unknown): { statusCode: number; body: ApiErrorBody } {
  if (error && typeof error === "object" && "statusCode" in error) {
    const statusCode = Number(error.statusCode);
    const code =
      "name" in error && typeof error.name === "string"
        ? error.name.replace(/Error$/, "").replace(/([a-z0-9])([A-Z])/g, "$1_$2").toUpperCase()
        : "REQUEST_ERROR";
    return {
      statusCode,
      body: {
        code,
        message: error instanceof Error ? error.message : "Request could not be completed"
      }
    };
  }
  return {
    statusCode: 500,
    body: { code: "INTERNAL_ERROR", message: "Request could not be completed" }
  };
}
