import { ApiHideProperty } from "@nestjs/swagger";
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  UpdateDateColumn,
} from "typeorm";
import { Project } from "../../project/entities/project.entity.js";
import { Task } from "../../task/entities/task.entity.js";

@Entity()
@Index(["projectId", "name"], { unique: true, where: `"deletedAt" IS NULL` })
export class Status {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ default: false })
  isDone: boolean;

  @Column()
  projectId: number;

  @ManyToOne(() => Project, (project) => project.statuses, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "projectId" })
  project: Relation<Project>;

  @OneToMany(() => Task, (task) => task.status)
  tasks: Task[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ select: false })
  @ApiHideProperty()
  deletedAt: Date;
}
