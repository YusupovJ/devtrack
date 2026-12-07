import { Entity, JoinColumn, ManyToOne, PrimaryColumn, type Relation } from "typeorm";
import { Tag } from "./tag.entity.js";
import { Task } from "../../task/entities/task.entity.js";

@Entity()
export class TagTask {
  @PrimaryColumn()
  tagId: number;

  @ManyToOne(() => Tag, (tag) => tag.tagTasks, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "tagId" })
  tag: Relation<Tag>;

  @PrimaryColumn()
  taskId: number;

  @ManyToOne(() => Task, (task) => task.tagTasks, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "taskId" })
  task: Relation<Task>;
}
