import { IsUUID } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

export class ListNotesDto extends PaginationQueryDto {
  @IsUUID()
  directory_id: string;
}
