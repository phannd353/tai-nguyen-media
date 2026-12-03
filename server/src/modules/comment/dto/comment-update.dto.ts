import { PartialType, PickType } from '@nestjs/swagger';
import { CommentBaseDto } from './comment-base.dto';

export class CommentUpdateDto extends PartialType(
  PickType(CommentBaseDto, ['content']),
) {}
