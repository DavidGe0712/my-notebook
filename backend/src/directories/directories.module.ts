import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Directory } from './directory.entity';
import { Note } from '../notes/note.entity';
import { DirectoriesController } from './directories.controller';
import { DirectoriesService } from './directories.service';

@Module({
  imports: [TypeOrmModule.forFeature([Directory, Note])],
  controllers: [DirectoriesController],
  providers: [DirectoriesService],
  exports: [DirectoriesService],
})
export class DirectoriesModule {}
