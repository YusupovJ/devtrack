import { ApiHideProperty } from "@nestjs/swagger";
import { Exclude } from "class-transformer";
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
  UpdateDateColumn,
} from "typeorm";
import { User } from "../../user/entities/user.entity.js";
import { Member } from "../../member/entities/member.entity.js";
import { Project } from "../../project/entities/project.entity.js";

@Entity()
export class Workspace {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column()
  ownerId: number;

  @ManyToOne(() => User, (user) => user.ownedWorkspaces, {
    onDelete: "RESTRICT",
    onUpdate: "CASCADE",
  })
  @JoinColumn({ name: "ownerId" })
  owner: Relation<User>;

  @OneToMany(() => Member, (member) => member.workspace)
  members: Member[];

  @OneToMany(() => Project, (project) => project.workspace)
  projects: Project[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn({ select: false })
  @ApiHideProperty()
  @Exclude()
  deletedAt: Date;
}
