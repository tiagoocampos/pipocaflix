import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FollowsService {
    constructor(private prisma: PrismaService) { }

    async toggleFollow(followerId: string, targetId: string) {

        const isSelfFollow = followerId === targetId;
        if (isSelfFollow) {
            throw new BadRequestException('Usuário não pode seguir a si mesmo');
        }

        const targetExists = await this.prisma.user.findUnique({
            where: { id: targetId },
        });

        if (!targetExists) {
            throw new NotFoundException('Usuário não encontrado');
        }





        const follow = await this.prisma.follow.findUnique({
            where: {
                followerId_followingId: {
                    followerId: followerId,
                    followingId: targetId
                }
            }
        })

        let following: boolean;

        if (follow) {
            await this.prisma.follow.delete({
                where: {
                    followerId_followingId: {
                        followerId: followerId,
                        followingId: targetId
                    }
                }
            })

            following = false;
        } else {
            await this.prisma.follow.create({
                data: {
                    followerId: followerId,
                    followingId: targetId
                }
            })

            following = true;
        }

        const followersCount = await this.prisma.follow.count({
            where: { followingId: targetId }
        })

        return { following, followersCount };


    }



}
