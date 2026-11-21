import { Body, Controller, Delete, Get, Param, ParseIntPipe, ParseUUIDPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { LibraryService } from './library.service';
import { CreateLibraryDto } from './dto/create-library-item.dto';
import { UpdateLibraryDto } from './dto/update-library.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('library')
export class LibraryController {
  constructor(private readonly libraryService: LibraryService) { }

  @Post()
  create(@CurrentUser('userId') userId: string, @Body() dto: CreateLibraryDto) {
    return this.libraryService.create(userId, dto);
  }

  @Get()
  findAll(
    @CurrentUser('userId') userId: string,
    @Query('status') status?: string,
    @Query('favorite') favorite?: string,
    @Query('mediaType') mediaType?: string,
  ) {
    return this.libraryService.findAll(userId, status, favorite, mediaType);
  }

  @Get('by-title/:mediaType/:tmdbId')
  findByTitle(
    @CurrentUser('userId') userId: string,
    @Param('mediaType') mediaType: string,
    @Param('tmdbId', ParseIntPipe) tmdbId: number,
  ) {
    return this.libraryService.findByTitle(userId, mediaType, tmdbId);
  }

  @Patch(':id')
  update(@CurrentUser('userId') userId: string, @Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateLibraryDto) {
    return this.libraryService.update(userId, id, dto);
  }

  @Delete(':id')
  remove(@CurrentUser('userId') userId: string, @Param('id', ParseUUIDPipe) id: string) {
    return this.libraryService.remove(userId, id);
  }
}
