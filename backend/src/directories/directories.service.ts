import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Directory } from './directory.entity';
import { Note } from '../notes/note.entity';
import { CreateDirectoryDto } from './dto/create-directory.dto';
import { UpdateDirectoryDto } from './dto/update-directory.dto';

@Injectable()
export class DirectoriesService {
  constructor(
    @InjectRepository(Directory)
    private readonly directoriesRepo: Repository<Directory>,
    @InjectRepository(Note)
    private readonly notesRepo: Repository<Note>,
  ) {}

  findAll(userId: string) {
    return this.directoriesRepo.find({
      where: { userId },
      order: { created_at: 'ASC' },
    });
  }

  async create(userId: string, dto: CreateDirectoryDto) {
    if (!dto.name?.trim()) {
      throw new BadRequestException('Name is required');
    }

    if (dto.parent_id) {
      const parent = await this.directoriesRepo.findOne({
        where: { id: dto.parent_id, userId },
      });
      if (!parent) {
        throw new BadRequestException('Parent directory not found');
      }
    }

    const entity = this.directoriesRepo.create({
      userId,
      name: dto.name.trim(),
      parentId: dto.parent_id ?? null,
    });
    return this.directoriesRepo.save(entity);
  }

  async update(userId: string, id: string, dto: UpdateDirectoryDto) {
    if (!dto.name?.trim()) {
      throw new BadRequestException('Name is required');
    }

    const existing = await this.directoriesRepo.findOne({ where: { id, userId } });
    if (!existing) {
      throw new NotFoundException('Directory not found');
    }

    existing.name = dto.name.trim();
    return this.directoriesRepo.save(existing);
  }

  async remove(userId: string, id: string) {
    const existing = await this.directoriesRepo.findOne({ where: { id, userId } });
    if (!existing) {
      throw new NotFoundException('Directory not found');
    }

    const noteCount = await this.notesRepo.count({
      where: { userId, directoryId: id },
    });

    if (noteCount > 0) {
      throw new BadRequestException('Directory contains notes. Please remove notes first.');
    }

    await this.directoriesRepo.delete({ id, userId });
    return { message: 'Directory deleted' };
  }
}
