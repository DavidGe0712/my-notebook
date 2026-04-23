import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Note } from './entities/note.entity';
import { Directory } from '../directory/entities/directory.entity';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';

@Injectable()
export class NoteService {
  constructor(
    @InjectRepository(Note)
    private readonly noteRepository: Repository<Note>,
    @InjectRepository(Directory)
    private readonly directoryRepository: Repository<Directory>,
  ) {}

  async list(
    userId: string,
    directoryId: string,
    page = 1,
    limit = 20,
  ) {
    if (!directoryId) {
      throw new BadRequestException('Directory is required.');
    }
    const directory = await this.directoryRepository.findOne({
      where: { id: directoryId, userId },
    });
    if (!directory) {
      throw new NotFoundException('Directory not found.');
    }
    const skip = (page - 1) * limit;
    const [notes, total] = await this.noteRepository.findAndCount({
      where: { user_id: userId, directory_id: directoryId },
      order: { updated_at: 'DESC' },
      skip,
      take: limit,
    });
    return {
      notes: notes.map((note) => ({
        id: note.id,
        title: note.title,
        content_preview: (note.content ?? '').slice(0, 100),
        updated_at: note.updated_at,
      })),
      total,
      page,
      limit,
    };
  }

  async detail(userId: string, id: string) {
    const note = await this.noteRepository.findOne({ where: { id, user_id: userId } });
    if (!note) {
      throw new NotFoundException('Note not found.');
    }
    return note;
  }

  async create(userId: string, dto: CreateNoteDto) {
    const directory = await this.directoryRepository.findOne({
      where: { id: dto.directory_id, userId },
    });
    if (!directory) {
      throw new NotFoundException('Directory not found.');
    }
    const note = this.noteRepository.create({
      title: dto.title,
      content: dto.content ?? '',
      directory_id: dto.directory_id,
      user_id: userId,
    });
    return this.noteRepository.save(note);
  }

  async update(userId: string, id: string, dto: UpdateNoteDto) {
    const note = await this.noteRepository.findOne({ where: { id, user_id: userId } });
    if (!note) {
      throw new NotFoundException('Note not found.');
    }
    if (dto.title !== undefined) {
      note.title = dto.title;
    }
    if (dto.content !== undefined) {
      note.content = dto.content;
    }
    return this.noteRepository.save(note);
  }

  async delete(userId: string, id: string) {
    const note = await this.noteRepository.findOne({ where: { id, user_id: userId } });
    if (!note) {
      throw new NotFoundException('Note not found.');
    }
    await this.noteRepository.remove(note);
  }
}
