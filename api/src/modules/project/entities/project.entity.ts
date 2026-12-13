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
import { Workspace } from "../../workspace/entities/workspace.entity.js";
import { Status } from "../../status/entities/status.entity.js";
import { Tag } from "../../tag/entities/tag.entity.js";
import { Task } from "../../task/entities/task.entity.js";

@Entity()
@Index(["workspaceId", "createdAt"])
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  workspaceId: number;

  @ManyToOne(() => Workspace, (workspace) => workspace.projects, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "workspaceId" })
  workspace: Relation<Workspace>;

  @OneToMany(() => Status, (status) => status.project)
  statuses: Status[];

  @OneToMany(() => Tag, (tag) => tag.project)
  tags: Tag[];

  @OneToMany(() => Task, (task) => task.project)
  tasks: Task[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ select: false })
  @ApiHideProperty()
  deletedAt: Date;
}
