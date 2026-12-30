import { ApiHideProperty } from "@nestjs/swagger";
import { Exclude } from "class-transformer";
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { Session } from "../../auth/entities/session.entity.js";
import { Workspace } from "../../workspace/entities/workspace.entity.js";
import { Member } from "../../member/entities/member.entity.js";

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Exclude()
  @Column({ select: false })
  @ApiHideProperty()
  password: string;

  @Column()
  fullName: string;

  @Column("bool", { default: false })
  isVerified: boolean;

  @Column("varchar", { nullable: true })
  @Index()
  verificationId: string | null;

  @OneToMany(() => Session, (session) => session.user)
  sessions: Session[];

  @OneToMany(() => Workspace, (workspace) => workspace.owner)
  ownedWorkspaces: Workspace[];

  @OneToMany(() => Member, (member) => member.user)
  memberships: Member[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ select: false })
  @ApiHideProperty()
  deletedAt: Date;
}
