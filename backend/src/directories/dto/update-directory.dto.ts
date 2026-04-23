import { IsString, MaxLength } from 'class-validator';

export class UpdateDirectoryDto {
  @IsString()
  @MaxLength(50)
  name: string;
}
