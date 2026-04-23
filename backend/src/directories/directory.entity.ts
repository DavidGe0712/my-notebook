import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseAppEntity } from '../common/entities/base.entity';
import { User } from '../users/user.entity';
import { Note } from '../notes/note.entity';

@Entity('directories')
@Index(['userId'])
@Index(['parentId'])
export class Directory extends BaseAppEntity {
  @Column({ type: 'varchar', length: 50 })
  name: string;

  @Column({ name: 'user_id', type: 'char', length: 36 })
  userId: string;

  @Column({ name: 'parent_id', type: 'char', length: 36, nullable: true })
  parentId: string | null;

  @ManyToOne(() => User, (user) => user.directories, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Directory, (directory) => directory.children, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn({ name: 'parent_id' })
  parent: Directory | null;

  @OneToMany(() => Directory, (directory) => directory.parent)
  children: Directory[];

  @OneToMany(() => Note, (note) => note.directory)
  notes: Note[];
}
