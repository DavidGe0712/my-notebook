import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DirectoryService } from './directory.service';
import { CreateDirectoryDto } from './dto/create-directory.dto';
import { UpdateDirectoryDto } from './dto/update-directory.dto';
import type { AuthRequest } from '../auth/types/auth-request.type';
import { ApiResponse } from '../common/types/api-response.type';

@Controller('directories')
@UseGuards(JwtAuthGuard)
export class DirectoryController {
  constructor(private readonly directoryService: DirectoryService) {}

  @Get()
  async list(@Req() req: AuthRequest): Promise<ApiResponse<unknown>> {
    const tree = await this.directoryService.getTree(req.user.id);
    return { success: true, data: tree };
  }

  @Post()
  async create(
    @Req() req: AuthRequest,
    @Body() dto: CreateDirectoryDto,
  ): Promise<ApiResponse<unknown>> {
    const payload = await this.directoryService.create(req.user.id, dto);
    return { success: true, data: payload };
  }

  @Put(':id')
  async update(
    @Req() req: AuthRequest,
    @Param('id') id: string,
    @Body() dto: UpdateDirectoryDto,
  ): Promise<ApiResponse<unknown>> {
    const payload = await this.directoryService.update(req.user.id, id, dto);
    return { success: true, data: payload };
  }

  @Delete(':id')
  async remove(
    @Req() req: AuthRequest,
    @Param('id') id: string,
  ): Promise<ApiResponse<{ message: string }>> {
    const payload = await this.directoryService.remove(req.user.id, id);
    return { success: true, data: payload };
  }
}
