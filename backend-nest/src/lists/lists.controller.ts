import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { ListsService } from './lists.service';
import { CreateListDto } from './dto/create-list.dto';
import { AddListItemDto } from './dto/add-list-item.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('lists')
export class ListsController {
  constructor(private readonly listsService: ListsService) { }

  @Post()
  create(@CurrentUser('userId') userId: string, @Body() dto: CreateListDto) {
    return this.listsService.create(userId, dto);
  }

  @Get()
  findAll(@CurrentUser('userId') userId: string) {
    return this.listsService.findAll(userId);
  }

  @Get(':id')
  findOne(@CurrentUser('userId') userId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.listsService.findOne(userId, id);
  }

  @Patch(':id')
  rename(@CurrentUser('userId') userId: string, @Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateListDto) {
    return this.listsService.rename(userId, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser('userId') userId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.listsService.remove(userId, id);
  }

  @Post(':id/items')
  addItem(@CurrentUser('userId') userId: string, @Param('id', ParseUUIDPipe) id: string, @Body() dto: AddListItemDto) {
    return this.listsService.addItem(userId, id, dto);
  }

  @Delete(':id/items/:mediaId')
  removeItem(
    @CurrentUser('userId') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('mediaId', ParseUUIDPipe) mediaId: string,
  ) {
    return this.listsService.removeItem(userId, id, mediaId);
  }
}
