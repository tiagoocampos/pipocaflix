import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { FollowsService } from './follows.service';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { CurrentUser } from 'src/auth/current-user.decorator';


@Controller('follows')
export class FollowsController {
    constructor(private readonly followsService: FollowsService) { }

    @UseGuards(JwtAuthGuard)
    @Post(':targetId')
    toggleFollow(
        @CurrentUser('userId') userId: string,
        @Param('targetId') targetId: string) {
        return this.followsService.toggleFollow(userId, targetId)
    }
}
