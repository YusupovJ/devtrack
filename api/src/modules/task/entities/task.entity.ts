import { ApiHideProperty } from "@nestjs/swagger";
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { Member } from "../../member/entities/member.entity.js";
import { Status } from "../../status/entities/status.entity.js";
import { Project } from "../../project/entities/project.entity.js";
import { Comment } from "../../comment/entities/comment.entity.js";
import { Attachment } from "../../attachment/entities/attachment.entity.js";
import { TaskDependency } from "./task-dependency.entity.js";
import { TagTask } from "../../tag/entities/tag-task.entity.js";

@Entity()
@Unique(["statusId", "position"], { deferrable: "INITIALLY DEFERRED" })
export class Task {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: "text", nullable: true })
  description: string;

  @Column({ type: "int", nullable: true })
  priority: number;

  @Column({ type: "date", nullable: true })
  deadline: Date;

  @Column({ type: "int", nullable: true })
  position: number | null;

  @Column({ type: "int", nullable: true })
  assignedId: number;

  @ManyToOne(() => Member, (member) => member.assignedTasks, {
    nullable: true,
    onDelete: "SET NULL",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "assignedId" })
  assignee: Relation<Member>;

  @Column({ nullable: true })
  assignedById: number;

  @ManyToOne(() => Member, (member) => member.createdTasks, {
    nullable: true,
    onDelete: "SET NULL",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "assignedById" })
  assigner: Relation<Member>;

  @Column()
  statusId: number;

  @ManyToOne(() => Status, (status) => status.tasks, {
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "statusId" })
  status: Relation<Status>;

  @Column()
  projectId: number;

  @ManyToOne(() => Project, (project) => project.tasks, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "projectId" })
  project: Relation<Project>;

  @Column({ nullable: true })
  parentTaskId: number | null;

  @ManyToOne(() => Task, (task) => task.subtasks, {
    nullable: true,
    onDelete: "SET NULL",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "parentTaskId" })
  parentTask: Relation<Task> | null;

  @OneToMany(() => Task, (task) => task.parentTask)
  subtasks: Task[];

  @OneToMany(() => Comment, (comment) => comment.task)
  comments: Comment[];

  @OneToMany(() => Attachment, (attachment) => attachment.task)
  attachments: Attachment[];

  @OneToMany(() => TaskDependency, (dependency) => dependency.task)
  dependencies: TaskDependency[];

  @OneToMany(() => TaskDependency, (dependency) => dependency.dependsOnTask)
  dependents: TaskDependency[];

  @OneToMany(() => TagTask, (tagTask) => tagTask.task)
  tagTasks: TagTask[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ select: false })
  @ApiHideProperty()
  deletedAt: Date;
}
