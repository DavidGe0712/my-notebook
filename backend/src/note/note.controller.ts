import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/types/auth-request.type';
import { NoteService } from './note.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { UpdateNoteDto } from './dto/update-note.dto';
import type { ApiResponse } from '../common/types/api-response.type';

@Controller('notes')
@UseGuards(JwtAuthGuard)
export class NoteController {
  constructor(private readonly noteService: NoteService) {}

  @Get()
  async list(
    @Req() req: AuthRequest,
    @Query('directory_id') directoryId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '20',
  ): Promise<
    ApiResponse<{
      notes: Array<{
        id: string;
        title: string;
        content_preview: string;
        updated_at: Date;
      }>;
      total: number;
      page: number;
      limit: number;
    }>
  > {
    const payload = await this.noteService.list(
      req.user.id,
      directoryId,
      Number(page),
      Number(limit),
    );
    return { success: true, data: payload };
  }

  @Get(':id')
  async detail(
    @Req() req: AuthRequest,
    @Param('id') id: string,
  ): Promise<ApiResponse<unknown>> {
    const note = await this.noteService.detail(req.user.id, id);
    return { success: true, data: note };
  }

  @Post()
  async create(
    @Req() req: AuthRequest,
    @Body() dto: CreateNoteDto,
  ): Promise<ApiResponse<unknown>> {
    const note = await this.noteService.create(req.user.id, dto);
    return { success: true, data: note };
  }

  @Put(':id')
  async update(
    @Req() req: AuthRequest,
    @Param('id') id: string,
    @Body() dto: UpdateNoteDto,
  ): Promise<ApiResponse<unknown>> {
    const note = await this.noteService.update(req.user.id, id, dto);
    return { success: true, data: note };
  }

  @Delete(':id')
  async delete(
    @Req() req: AuthRequest,
    @Param('id') id: string,
  ): Promise<ApiResponse<{ message: string }>> {
    await this.noteService.delete(req.user.id, id);
    return { success: true, data: { message: 'Note deleted successfully.' } };
  }
}
