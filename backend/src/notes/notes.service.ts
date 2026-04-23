import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Note } from './note.entity';
import { Directory } from '../directories/directory.entity';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import { ListNotesDto } from './dto/list-notes.dto';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(Note)
    private readonly notesRepo: Repository<Note>,
    @InjectRepository(Directory)
    private readonly directoriesRepo: Repository<Directory>,
  ) {}

  async list(userId: string, query: ListNotesDto) {
    if (!query.directory_id) {
      throw new BadRequestException('directory_id is required');
    }

    const dir = await this.directoriesRepo.findOne({
      where: { id: query.directory_id, userId },
    });
    if (!dir) {
      throw new ForbiddenException('Forbidden');
    }

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const [notes, total] = await this.notesRepo.findAndCount({
      where: { userId, directoryId: query.directory_id },
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { notes, total };
  }

  async create(userId: string, dto: CreateNoteDto) {
    if (!dto.title?.trim() || !dto.directory_id) {
      throw new BadRequestException('Title and directory_id are required');
    }

    const dir = await this.directoriesRepo.findOne({
      where: { id: dto.directory_id, userId },
    });

    if (!dir) {
      throw new ForbiddenException('Forbidden');
    }

    const note = this.notesRepo.create({
      userId,
      directoryId: dto.directory_id,
      title: dto.title.trim(),
      content: dto.content ?? '',
    });

    return this.notesRepo.save(note);
  }

  async findOne(userId: string, id: string) {
    const note = await this.notesRepo.findOne({ where: { id, userId } });
    if (!note) {
      throw new NotFoundException('Note not found');
    }
    return note;
  }

  async update(userId: string, id: string, dto: UpdateNoteDto) {
    if (dto.title === undefined && dto.content === undefined) {
      throw new BadRequestException(
        'At least one field (title or content) must be provided',
      );
    }

    const note = await this.notesRepo.findOne({ where: { id, userId } });
    if (!note) {
      throw new NotFoundException('Note not found');
    }

    if (dto.title !== undefined) {
      note.title = dto.title.trim();
    }
    if (dto.content !== undefined) {
      note.content = dto.content;
    }

    return this.notesRepo.save(note);
  }

  async remove(userId: string, id: string) {
    const note = await this.notesRepo.findOne({ where: { id, userId } });
    if (!note) {
      throw new NotFoundException('Note not found');
    }

    await this.notesRepo.delete({ id, userId });
    return { message: 'Note deleted' };
  }
}
