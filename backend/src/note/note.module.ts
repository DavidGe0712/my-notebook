import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Note } from './entities/note.entity';
import { Directory } from '../directory/entities/directory.entity';
import { NoteService } from './note.service';
import { NoteController } from './note.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Note, Directory])],
  providers: [NoteService],
  controllers: [NoteController],
})
export class NoteModule {}
