import { Exclude, Expose, Transform } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  IsUrl,
  Length,
  Min,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

@Exclude()
export class ResourceBaseDto {
  @Expose()
  @ApiProperty({ format: 'uuid' })
  @IsUUID('4')
  id!: string;

  @Expose()
  @ApiProperty({ maxLength: 255 })
  @IsString()
  @Length(1, 255)
  @Transform(({ value }) => value?.trim())
  title!: string;

  @Expose()
  @ApiProperty({ maxLength: 255 })
  @IsString()
  @Length(1, 255)
  @Transform(({ value }) => value?.trim())
  slug!: string;

  @Expose()
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(1)
  @Transform(({ value }) => value?.trim())
  description?: string;

  @Expose()
  @ApiProperty({ description: 'Resource price', minimum: 0, example: 0 })
  @IsNumber()
  @Min(0)
  price!: number;

  @Expose()
  @ApiPropertyOptional({ format: 'url' })
  @IsOptional()
  @IsUrl()
  @Transform(({ value }) => value?.trim())
  thumbnail?: string;

  @Expose()
  @ApiPropertyOptional({ type: String, isArray: true, format: 'url' })
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  media?: string[];

  @Expose()
  @ApiProperty({ description: 'ID của người tạo tài nguyên' })
  @IsString()
  creatorId!: string;

  @Expose()
  @ApiPropertyOptional({ type: String, format: 'uuid', nullable: true })
  @IsOptional()
  @IsUUID('4')
  categoryId?: string | null;

  @Expose()
  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  views!: number;

  @Expose()
  @ApiProperty({ minimum: 0 })
  @IsInt()
  @Min(0)
  likes!: number;

  @Expose()
  @ApiProperty({ format: 'date-time' })
  createdAt!: Date;

  @Expose()
  @ApiProperty({ format: 'date-time' })
  updatedAt!: Date;
}
