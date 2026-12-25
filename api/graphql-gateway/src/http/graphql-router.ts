import { Router } from "express";
import { buildSchema, graphql, type GraphQLSchema, type ValueNode } from "graphql";
import { taskTypeDefs } from "../schema/tasks-schema.js";
import { TasksService } from "../services/tasks-service.js";
import { logGraphQLErrors } from "../observability/errors.js";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const dateTimePattern =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

export function installDateTimeScalar(schema: GraphQLSchema): void {
  const scalar = schema.getType("DateTime");
  if (!scalar || !("serialize" in scalar)) throw new Error("DateTime scalar is missing");
  scalar.serialize = (value: unknown) => {
    if (typeof value !== "string" || !dateTimePattern.test(value) || Number.isNaN(Date.parse(value))) {
      throw new TypeError("DateTime must be an RFC 3339 timestamp with an offset");
    }
    return value;
  };
  scalar.parseValue = (value: unknown) => {
    if (typeof value !== "string" || !dateTimePattern.test(value) || Number.isNaN(Date.parse(value))) {
      throw new TypeError("DateTime must be an RFC 3339 timestamp with an offset");
    }
    return value;
  };
  scalar.parseLiteral = (ast: ValueNode) => {
    if (ast.kind !== "StringValue" || !dateTimePattern.test(ast.value) || Number.isNaN(Date.parse(ast.value))) {
      throw new TypeError("DateTime must be an RFC 3339 timestamp with an offset");
    }
    return ast.value;
  };
}

function validateIds(value: unknown): void {
  if (typeof value !== "string" || !uuidPattern.test(value)) {
    throw new TypeError("Task ID must be a UUID");
  }
}

export async function createGraphQLRouter(service = new TasksService()): Promise<Router> {
  const router = Router();
  const schema = buildSchema(taskTypeDefs);
  installDateTimeScalar(schema);
  const rootValue = {
    tasks: () => service.list(),
    createTask: ({ input }: { input: { title: string; dueAt?: string | null } }) => service.create(input),
    updateTask: ({ id, input }: { id: string; input: { title?: string; dueAt?: string | null } }) =>
      service.update(id, input),
    setTaskCompletion: ({ id, completed }: { id: string; completed: boolean }) =>
      service.setCompletion(id, completed),
    deleteTask: ({ id }: { id: string }) => service.delete(id),
    reorderTasks: ({ taskIds }: { taskIds: string[] }) => service.reorder(taskIds)
  };

  router.post("/", async (request, response) => {
    const { query, variables, operationName } = request.body as {
      query?: unknown;
      variables?: Record<string, unknown>;
      operationName?: string;
    };
    if (typeof query !== "string") {
      response.status(400).json({ errors: [{ message: "GraphQL query is required" }] });
      return;
    }

    const validationErrors = validateOperationVariables(variables);
    if (validationErrors.length) {
      response.status(400).json({
        errors: validationErrors.map((message) => ({ message, extensions: { code: "BAD_USER_INPUT" } }))
      });
      return;
    }
    const result = await graphql({
      schema,
      source: query,
      rootValue,
      variableValues: variables,
      operationName
    });
    if (result.errors?.length) logGraphQLErrors(result.errors);
    response.json(result);
  });
  return router;
}

function validateOperationVariables(variables: Record<string, unknown> | undefined): string[] {
  if (!variables) return [];
  const errors: string[] = [];
  const maybeId = variables.id;
  if (maybeId !== undefined) {
    try {
      validateIds(maybeId);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : "Task ID must be a UUID");
    }
  }
  const input = variables.input;
  if (typeof input === "object" && input !== null && "dueAt" in input) {
    const dueAt = (input as { dueAt?: unknown }).dueAt;
    if (
      dueAt !== null &&
      dueAt !== undefined &&
      (typeof dueAt !== "string" || !dateTimePattern.test(dueAt) || Number.isNaN(Date.parse(dueAt)))
    ) {
      errors.push("DateTime must be an RFC 3339 timestamp with an offset");
    }
  }
  return errors;
}
