import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  ManyToOne,
  PrimaryColumn,
  type Relation,
  UpdateDateColumn,
} from "typeorm";
import { User } from "../../user/entities/user.entity.js";

@Entity()
export class Session {
  @PrimaryColumn("uuid")
  id: string;

  @Column("varchar")
  refreshToken: string;

  @ManyToOne(() => User, (user) => user.sessions, { onDelete: "CASCADE" })
  @Index()
  user: Relation<User>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  @Index()
  updatedAt: Date;
}
