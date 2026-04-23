import { IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateDirectoryDto {
  @IsString()
  @MaxLength(50)
  name: string;

  @IsOptional()
  @IsUUID()
  parent_id?: string | null;
}
