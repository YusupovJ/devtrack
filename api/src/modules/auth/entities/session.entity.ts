import { Column, CreateDateColumn, Entity, Index, ManyToOne, PrimaryColumn, UpdateDateColumn } from "typeorm";
import { User } from "../../user/entities/user.entity.js";

@Entity()
export class Session {
  @PrimaryColumn("uuid")
  id: string;

  @Column("varchar")
  refreshToken: string;

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @Index()
  user: User;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  @Index()
  updatedAt: Date;
}
