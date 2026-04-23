import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Directory } from './entities/directory.entity';
import { CreateDirectoryDto } from './dto/create-directory.dto';
import { UpdateDirectoryDto } from './dto/update-directory.dto';

type DirectoryTreeNode = {
  id: string;
  name: string;
  parent_id: string | null;
  children: DirectoryTreeNode[];
};

@Injectable()
export class DirectoryService {
  constructor(
    @InjectRepository(Directory)
    private readonly directoryRepository: Repository<Directory>,
  ) {}

  async getTree(userId: string): Promise<DirectoryTreeNode[]> {
    const dirs = await this.directoryRepository.find({
      where: { userId },
      order: { createdAt: 'ASC' },
    });
    const map = new Map<string, DirectoryTreeNode>();
    const roots: DirectoryTreeNode[] = [];

    for (const d of dirs) {
      map.set(d.id, {
        id: d.id,
        name: d.name,
        parent_id: d.parentId,
        children: [],
      });
    }
    for (const d of dirs) {
      const node = map.get(d.id)!;
      if (!d.parentId) {
        roots.push(node);
      } else {
        const parent = map.get(d.parentId);
        if (parent) {
          parent.children.push(node);
        } else {
          roots.push(node);
        }
      }
    }
    return roots;
  }

  async create(userId: string, dto: CreateDirectoryDto): Promise<Directory> {
    if (dto.parent_id) {
      const parent = await this.directoryRepository.findOne({
        where: { id: dto.parent_id, userId },
      });
      if (!parent) {
        throw new NotFoundException('Parent directory not found.');
      }
    }

    const duplicate = await this.directoryRepository.findOne({
      where: {
        userId,
        name: dto.name,
        ...(dto.parent_id ? { parentId: dto.parent_id } : { parentId: IsNull() }),
      },
    });
    if (duplicate) {
      throw new BadRequestException('Directory with same name already exists.');
    }

    const entity = this.directoryRepository.create({
      name: dto.name,
      parentId: dto.parent_id ?? null,
      userId,
    });
    return this.directoryRepository.save(entity);
  }

  async update(userId: string, id: string, dto: UpdateDirectoryDto) {
    const directory = await this.directoryRepository.findOne({
      where: { id, userId },
    });
    if (!directory) {
      throw new NotFoundException('Directory not found.');
    }
    directory.name = dto.name;
    return this.directoryRepository.save(directory);
  }

  async remove(userId: string, id: string) {
    const directory = await this.directoryRepository.findOne({
      where: { id, userId },
    });
    if (!directory) {
      throw new NotFoundException('Directory not found.');
    }
    await this.directoryRepository.remove(directory);
    return { message: 'Directory deleted successfully.' };
  }
}
