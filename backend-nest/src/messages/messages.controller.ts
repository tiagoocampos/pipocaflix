import { Body, Controller, Get, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { CurrentUser } from 'src/auth/current-user.decorator';
import { CreateMessageDto } from './dto/create-message.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post(':userId')
  sendMessage(
    @CurrentUser('userId') myId: string, 
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() dto: CreateMessageDto
  ){
      
    return this.messagesService.sendMessage(myId, userId, dto)
  }

  @Get('conversations')
  getConversations(@CurrentUser('userId') myId: string) {
    return this.messagesService.getConversations(myId);
  }
  

}
