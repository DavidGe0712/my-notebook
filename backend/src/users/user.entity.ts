import { Column, Entity, OneToMany } from 'typeorm';
import { BaseAppEntity } from '../common/entities/base.entity';
import { Directory } from '../directories/directory.entity';
import { Note } from '../notes/note.entity';

@Entity('users')
export class User extends BaseAppEntity {
  @Column({ type: 'varchar', length: 50, unique: true })
  username: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 255 })
  passwordHash: string;

  @OneToMany(() => Directory, (directory) => directory.user)
  directories: Directory[];

  @OneToMany(() => Note, (note) => note.user)
  notes: Note[];
}
