import { Controller, Get, Param, Query } from '@nestjs/common';
import { TmdbService } from './tmdb.service';

@Controller('tmdb')
export class TmdbController {
  constructor(private readonly tmdbService: TmdbService) {}

  @Get('trending')
  getTrending() {
    return this.tmdbService.getTrending();
  }

  @Get('search')
  search(@Query('query') query: string) {
    return this.tmdbService.search(query);
  }

  @Get('movie/:id')
  getMovie(@Param('id') id: string) {
    return this.tmdbService.getMovie(id);
  }

  @Get('tv/:id')
  getTv(@Param('id') id: string) {
    return this.tmdbService.getTv(id);
  }

  @Get('list/:type/:sort')
  getList(
    @Param('type') type: string,
    @Param('sort') sort: string,
    @Query('page') page: string,
  ) {
    return this.tmdbService.getList(type, sort, page);
  }
}
