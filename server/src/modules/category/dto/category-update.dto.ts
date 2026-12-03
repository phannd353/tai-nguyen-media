import { PartialType, PickType } from '@nestjs/swagger';
import { CategoryBaseDto } from './category-base.dto';

export class CategoryUpdateDto extends PartialType(
  PickType(CategoryBaseDto, ['name', 'slug']),
) {}
