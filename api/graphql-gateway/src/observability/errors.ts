export function logGraphQLErrors(errors: readonly Error[]): void {
  for (const error of errors) {
    console.error(JSON.stringify({
      level: "error",
      event: "graphql.execution_error",
      message: error.message
    }));
  }
}
