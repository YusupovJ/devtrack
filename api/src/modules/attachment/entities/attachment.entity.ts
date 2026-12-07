import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from "typeorm";
import { Task } from "../../task/entities/task.entity.js";
import { Member } from "../../member/entities/member.entity.js";

@Entity()
export class Attachment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  fileName: string;

  @Column()
  fileUrl: string;

  @Column()
  size: number;

  @Column()
  taskId: number;

  @ManyToOne(() => Task, (task) => task.attachments, {
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "taskId" })
  task: Relation<Task>;

  @Column({ nullable: true })
  memberId: number;

  @ManyToOne(() => Member, (member) => member.attachments, {
    nullable: true,
    onDelete: "SET NULL",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "memberId" })
  member: Relation<Member>;

  @CreateDateColumn()
  createdAt: Date;
}
