export const taskTypeDefs = /* GraphQL */ `
  scalar DateTime

  enum TaskStatus {
    ACTIVE
    COMPLETED
  }

  type Task {
    id: ID!
    title: String!
    status: TaskStatus!
    dueAt: DateTime
    priorityPosition: Int
    createdAt: DateTime!
    updatedAt: DateTime!
    completedAt: DateTime
  }

  input CreateTaskInput {
    title: String!
    dueAt: DateTime
  }

  input UpdateTaskInput {
    title: String
    dueAt: DateTime
  }

  type Query {
    tasks: [Task!]!
  }

  type Mutation {
    createTask(input: CreateTaskInput!): Task!
    updateTask(id: ID!, input: UpdateTaskInput!): Task!
    setTaskCompletion(id: ID!, completed: Boolean!): Task!
    deleteTask(id: ID!): Boolean!
    reorderTasks(taskIds: [ID!]!): [Task!]!
  }
`;
