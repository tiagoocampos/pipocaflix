import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, DefaultValuePipe, ParseIntPipe } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { CurrentUser } from 'src/auth/current-user.decorator';
import { OptionalJwtAuthGuard } from 'src/auth/optional-jwt-auth.guard';
import { ChangePasswordDto } from './dto/change-password.dto';
import { DeleteAccountDto } from './dto/delete-account.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Post('register')
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  findMe(@CurrentUser('userId') userId: string) {
    return this.usersService.getMyProfile(userId);
  }

  @Get('search')
  searchUsers(@Query('q') q: string) {
    return this.usersService.searchUsers(q);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id')
  getProfile(@Param('id') id: string, @CurrentUser('userId') viewerId?: string) {
    return this.usersService.getPublicProfile(id, viewerId);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id/posts')
  getPosts(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @CurrentUser('userId') viewerId?: string,
  ) {
    return this.usersService.getUserPosts(id, page, limit, viewerId);
  }

  @Get(':id/comments')
  getComments(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.usersService.getUserComments(id, page, limit);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id/likes')
  getLikes(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @CurrentUser('userId') viewerId?: string,
  ) {
    return this.usersService.getUserLikes(id, page, limit, viewerId);
  }

  @Get(':id/followers')
  getFollowers(@Param('id') id: string) {
    return this.usersService.getFollowers(id);
  }

  @Get(':id/following')
  getFollowing(@Param('id') id: string) {
    return this.usersService.getFollowing(id);
  }

  //alterar senha
  @UseGuards(JwtAuthGuard)
  @Patch('change-password')
  changePassword(@Body() dto: ChangePasswordDto, @CurrentUser('userId') userId: string) {
    return this.usersService.changePassword(dto, userId);
  }

  //deletar conta
  @UseGuards(JwtAuthGuard)
  @Delete('delete-account')
  deleteAccount(@CurrentUser('userId') userId: string, @Body() dto: DeleteAccountDto) {
    return this.usersService.deleteAccount(userId, dto);
  }

}