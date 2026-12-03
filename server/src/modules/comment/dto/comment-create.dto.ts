import { OmitType } from '@nestjs/swagger';
import { CommentBaseDto } from './comment-base.dto';

export class CommentCreateDto extends OmitType(CommentBaseDto, [
  'id',
  'authorId',
  'createdAt',
  'updatedAt',
]) {}
