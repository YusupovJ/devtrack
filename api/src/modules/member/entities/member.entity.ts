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
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { Workspace } from "../../workspace/entities/workspace.entity.js";
import { User } from "../../user/entities/user.entity.js";
import { MemberRoleEnum } from "./member-role.enum.js";
import { Task } from "../../task/entities/task.entity.js";
import { Comment } from "../../comment/entities/comment.entity.js";
import { Attachment } from "../../attachment/entities/attachment.entity.js";

@Entity()
@Unique(["userId", "workspaceId"])
export class Member {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "enum", enum: MemberRoleEnum, default: MemberRoleEnum.GUEST })
  role: MemberRoleEnum;

  @Column()
  workspaceId: number;

  @ManyToOne(() => Workspace, (workspace) => workspace.members, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "workspaceId" })
  workspace: Relation<Workspace>;

  @Column()
  @Index()
  userId: number;

  @ManyToOne(() => User, (user) => user.memberships, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "userId" })
  user: Relation<User>;

  @OneToMany(() => Task, (task) => task.assignee)
  assignedTasks: Task[];

  @OneToMany(() => Task, (task) => task.assigner)
  createdTasks: Task[];

  @OneToMany(() => Comment, (comment) => comment.member)
  comments: Comment[];

  @OneToMany(() => Attachment, (attachment) => attachment.member)
  attachments: Attachment[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ select: false })
  @ApiHideProperty()
  deletedAt: Date;
}
