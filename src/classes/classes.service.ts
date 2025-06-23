import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ClassesService {
    constructor(private prisma: PrismaService) {}
    findAll() {
        return this.prisma.class.findMany();
    }
}