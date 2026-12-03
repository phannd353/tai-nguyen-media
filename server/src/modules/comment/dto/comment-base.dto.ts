import { Exclude, Expose, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID, MinLength, IsString } from 'class-validator';

@Exclude()
export class CommentBaseDto {
  @Expose()
  @ApiProperty({ format: 'uuid' })
  @IsUUID('4')
  id!: string;

  @Expose()
  @ApiProperty({ description: 'Nội dung bình luận' })
  @IsString()
  @MinLength(1)
  @Transform(({ value }) => value?.trim())
  content!: string;

  @Expose()
  @ApiProperty({ format: 'uuid' })
  @IsString()
  authorId!: string;

  @Expose()
  @ApiProperty({ format: 'uuid' })
  @IsUUID('4')
  resourceId!: string;

  @Expose()
  @ApiPropertyOptional({ format: 'uuid', nullable: true })
  @IsOptional()
  @IsUUID('4')
  parentId?: string;

  @Expose()
  @ApiProperty({ format: 'date-time' })
  createdAt!: Date;

  @Expose()
  @ApiProperty({ format: 'date-time' })
  updatedAt!: Date;
}
