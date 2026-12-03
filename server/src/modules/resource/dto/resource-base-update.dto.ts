import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';
import { ResourceBaseCreateDto } from './resource-base-create.dto';

export class ResourceBaseUpdateDto extends PartialType(ResourceBaseCreateDto) {
  @Expose()
  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  views?: number;

  @Expose()
  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  likes?: number;
}
