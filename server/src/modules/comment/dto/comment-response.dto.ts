import { Exclude } from 'class-transformer';
import { CommentBaseDto } from './comment-base.dto';
import { UserBriefResponseDto } from '@/modules/auth/dto';
import { ApiProperty } from '@nestjs/swagger';

@Exclude()
export class CommentResponseDto extends CommentBaseDto {
  @ApiProperty({
    description: 'Thông tin tác giả của bình luận',
    type: () => UserBriefResponseDto,
  })
  author?: UserBriefResponseDto;
}
