import { OmitType } from '@nestjs/swagger';
import { ResourceBaseDto } from './resource-base.dto';

export class ResourceBaseCreateDto extends OmitType(ResourceBaseDto, [
  'id',
  'creatorId',
  'views',
  'likes',
  'createdAt',
  'updatedAt',
]) {}
