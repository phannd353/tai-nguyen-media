import { OmitType } from '@nestjs/swagger';
import { CategoryBaseDto } from './category-base.dto';

export class CategoryCreateDto extends OmitType(CategoryBaseDto, [
  'id',
  'createdAt',
  'updatedAt',
]) {}
