import { Column, Entity, JoinColumn, ManyToOne, Index } from 'typeorm';
import { BaseAppEntity } from '../common/entities/base.entity';
import { User } from '../users/user.entity';
import { Directory } from '../directories/directory.entity';

@Entity('notes')
@Index(['userId', 'directoryId'])
export class Note extends BaseAppEntity {
  @Column({ name: 'user_id', type: 'char', length: 36 })
  userId: string;

  @Column({ name: 'directory_id', type: 'char', length: 36 })
  directoryId: string;

  @Column({ type: 'varchar', length: 100 })
  title: string;

  @Column({ type: 'text', default: '' })
  content: string;

  @ManyToOne(() => User, (user) => user.notes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Directory, (directory) => directory.notes, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'directory_id' })
  directory: Directory;
}
