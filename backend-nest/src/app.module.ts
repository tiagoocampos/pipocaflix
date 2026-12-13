import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { TmdbModule } from './tmdb/tmdb.module';
import { LibraryModule } from './library/library.module';
import { ListsModule } from './lists/lists.module';
import { StatsModule } from './stats/stats.module';
import { PostsModule } from './posts/posts.module';
import { CommentsModule } from './comments/comments.module';
import { FollowsModule } from './follows/follows.module';

@Module({
  imports: [UsersModule, PrismaModule, AuthModule, TmdbModule, LibraryModule, ListsModule, StatsModule, PostsModule, CommentsModule, FollowsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
