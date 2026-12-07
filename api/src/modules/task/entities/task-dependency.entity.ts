import { Entity, JoinColumn, ManyToOne, PrimaryColumn, type Relation } from "typeorm";
import { Task } from "./task.entity.js";

@Entity()
export class TaskDependency {
  @PrimaryColumn()
  taskId: number;

  @ManyToOne(() => Task, (task) => task.dependencies, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "taskId" })
  task: Relation<Task>;

  @PrimaryColumn()
  dependsOnTaskId: number;

  @ManyToOne(() => Task, (task) => task.dependents, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "dependsOnTaskId" })
  dependsOnTask: Relation<Task>;
}
