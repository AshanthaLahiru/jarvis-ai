import type { TasksService } from "../services/tasks-service.js";

export function createTaskResolvers(service: TasksService) {
  return {
    Query: {
      tasks: () => service.list()
    },
    Mutation: {
      createTask: (_parent: unknown, args: { input: { title: string; dueAt?: string | null } }) =>
        service.create(args.input),
      updateTask: (_parent: unknown, args: { id: string; input: { title?: string; dueAt?: string | null } }) =>
        service.update(args.id, args.input),
      setTaskCompletion: (_parent: unknown, args: { id: string; completed: boolean }) =>
        service.setCompletion(args.id, args.completed),
      deleteTask: (_parent: unknown, args: { id: string }) => service.delete(args.id),
      reorderTasks: (_parent: unknown, args: { taskIds: string[] }) => service.reorder(args.taskIds)
    }
  };
}
