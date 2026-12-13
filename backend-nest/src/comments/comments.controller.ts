import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CurrentUser } from 'src/auth/current-user.decorator';
import { CreateCommentDto } from './dto/create-comment.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) { }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@CurrentUser('userId') userId: string, @Body() dto: CreateCommentDto) {
    return this.commentsService.create(userId, dto)
  }

  @Get()
  findByPostId(@Query('postId') postId: string) {
    return this.commentsService.findByPostId(postId)
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':commentId')
  editComment(
    @CurrentUser('userId') userId: string,
    @Param('commentId') commentId: string,
    @Body() dto: UpdateCommentDto,
  ) {
    return this.commentsService.editComment(commentId, userId, dto.content);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':commentId')
  deleteComment(
    @CurrentUser('userId') userId: string,
    @Param('commentId') commentId: string
  ) {
    return this.commentsService.deleteComment(commentId, userId)
  }


}
