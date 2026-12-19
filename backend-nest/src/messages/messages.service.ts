import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';

@Injectable()
export class MessagesService {
    constructor(private prisma: PrismaService) { }

    async sendMessage(senderId: string, receiverId: string, dto: CreateMessageDto){

        if(senderId === receiverId){
            throw new BadRequestException('Você não pode enviar uma mensagem para você mesmo');
        }

        const receiver = await this.prisma.user.findUnique({
            where: { id: receiverId}
        })

        if(!receiver){
            throw new NotFoundException('Destinatário não encontrado');
        }

        

        const senderFollowsReceiver = await this.prisma.follow.findUnique({
            where: { followerId_followingId: { followerId: senderId, followingId: receiverId } },
          });
          
          const receiverFollowsSender = await this.prisma.follow.findUnique({
            where: { followerId_followingId: { followerId: receiverId, followingId: senderId } },
          });
          
          if (!senderFollowsReceiver || !receiverFollowsSender) {
            throw new ForbiddenException('Vocês precisam se seguir para trocar mensagens');
          }



        const message = await this.prisma.message.create({
            data: {
                senderId: senderId,
                receiverId: receiverId,
                content: dto.content,
            }, select: {
                id: true,
                senderId: true,
                receiverId: true,
                content: true,
                readAt: true,
                createdAt: true,
              }, 
            
        })

        return message;




    }

    async getConversations(myId: string) {
        // mensagem lida há mais de 24h não aparece mais
        const limit24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
        // 1) mensagens visíveis em que eu sou remetente OU destinatário, da mais nova para a mais antiga
        const messages = await this.prisma.message.findMany({
          where: {
            AND: [
              { OR: [{ senderId: myId }, { receiverId: myId }] },
              { OR: [{ readAt: null }, { readAt: { gt: limit24h } }] },
            ],
          },
          orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
          take: 500, // teto, para não carregar o banco inteiro
          select: {
            id: true,
            senderId: true,
            receiverId: true,
            content: true,
            readAt: true,
            createdAt: true,
          },
        });
    
        // 2) uma entrada por pessoa: a última mensagem e quantas não lidas
        const conversations = new Map<string, { lastMessage: (typeof messages)[number]; unread: number }>();
    
        for (const msg of messages) {
          // a "outra pessoa" é quem não sou eu
          const otherId = msg.senderId === myId ? msg.receiverId : msg.senderId;
    
          let conversation = conversations.get(otherId);
    
          // a primeira mensagem vista de cada pessoa é a mais nova (a lista vem ordenada)
          if (!conversation) {
            conversation = { lastMessage: msg, unread: 0 };
            conversations.set(otherId, conversation);
          }
    
          // mensagem que EU recebi e ainda não li
          if (msg.receiverId === myId && msg.readAt === null) {
            conversation.unread += 1;
          }
        }
    
        // 3) dados das pessoas de uma vez só (e não uma consulta por conversa)
        const otherIds = Array.from(conversations.keys());
    
        const users = await this.prisma.user.findMany({
          where: { id: { in: otherIds } },
          select: { id: true, name: true, avatarUrl: true },
        });
    
        // 4) monta a resposta; o Map guarda a ordem de inserção, então a conversa mais recente vem primeiro
        return otherIds.map((otherId) => {
          const conversation = conversations.get(otherId)!;
    
          return {
            user: users.find((user) => user.id === otherId),
            lastMessage: conversation.lastMessage,
            unread: conversation.unread,
          };
        });
      }
}
