import 'dotenv/config';
import { Injectable } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService extends PrismaClient {
    constructor() {
        const url = process.env.DATABASE_URL;
        if (!url) {
            throw new Error('DATABASE_URL não está definida');
        }

        super({ adapter: new PrismaPg({ connectionString: url }) });
    }
}