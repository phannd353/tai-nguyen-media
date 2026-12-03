import { Exclude } from 'class-transformer';
import { CategoryBaseDto } from './category-base.dto';

@Exclude()
export class CategoryResponseDto extends CategoryBaseDto {}
