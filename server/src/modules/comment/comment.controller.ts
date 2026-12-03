import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { RATE_LIMIT } from '@/config';
import { CurrentUser, Public } from '@/common/decorators/auth';
import {
  ApiCreatedSerializedResponse,
  ApiOkSerializedOperationResponse,
  ApiOkSerializedPaginatedResponse,
  ApiOkSerializedResponse,
} from '@/common/decorators';
import {
  CommentCreateDto,
  CommentQueryDto,
  CommentResponseDto,
  CommentUpdateDto,
} from './dto';
import { CommentService } from './comment.service';

@Controller('comments')
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Get()
  @Public()
  @ApiOkSerializedPaginatedResponse(CommentResponseDto)
  async getComments(@Query() query: CommentQueryDto) {
    return this.commentService.getComments(query);
  }

  @Get(':id')
  @Public()
  @ApiOkSerializedResponse(CommentResponseDto)
  getComment(@Param('id') id: string) {
    return this.commentService.getCommentById(id);
  }

  @Post()
  @Throttle(RATE_LIMIT.INTERNAL)
  @ApiCreatedSerializedResponse()
  createComment(
    @Body() payload: CommentCreateDto,
    @CurrentUser('id') authorId: string,
  ) {
    return this.commentService.createComment(authorId, payload);
  }

  @Put(':id')
  @Throttle(RATE_LIMIT.INTERNAL)
  @ApiOkSerializedOperationResponse()
  updateComment(
    @Param('id') id: string,
    @Body() payload: CommentUpdateDto,
    @CurrentUser('id') authorId: string,
  ) {
    return this.commentService.updateComment(id, authorId, payload);
  }

  @Delete(':id')
  @Throttle(RATE_LIMIT.INTERNAL)
  @ApiOkSerializedOperationResponse()
  deleteComment(@Param('id') id: string, @CurrentUser('id') authorId: string) {
    return this.commentService.deleteComment(id, authorId);
  }
}
