
export type Task = {
  id: string;
  title: string;
  desc: string;
  date: string;
  done: boolean;
};


export function createTaskId(): string {
  return crypto.randomUUID();
}
