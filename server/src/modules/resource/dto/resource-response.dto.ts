import { Exclude, Expose } from 'class-transformer';
import { ApiProperty, PickType } from '@nestjs/swagger';
import { ResourceBaseDto } from './resource-base.dto';
import { UserBriefResponseDto } from '@/modules/auth/dto';
import { CategoryResponseDto } from '@/modules/category/dto';

@Exclude()
export class ResourceBriefResponseDto extends PickType(ResourceBaseDto, [
  'id',
  'title',
  'slug',
  'description',
  'price',
  'thumbnail',
  'media',
  'creatorId',
  'categoryId',
  'views',
  'likes',
]) {
  @Expose()
  @ApiProperty({ type: UserBriefResponseDto })
  creator: UserBriefResponseDto;

  @Expose()
  @ApiProperty({ type: CategoryResponseDto, required: false })
  category?: CategoryResponseDto;

  @Expose()
  @ApiProperty({ format: 'date-time' })
  createdAt!: Date;

  @Expose()
  @ApiProperty({ format: 'date-time' })
  updatedAt!: Date;

  @Expose()
  @ApiProperty({ type: String, isArray: true, format: 'url' })
  media!: string[];
}

@Exclude()
export class ResourceDetailResponseDto extends ResourceBriefResponseDto {}
