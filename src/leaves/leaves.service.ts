import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto'; // 我們需要建立這個 DTO

@Injectable()
export class LeavesService {
    constructor(private prisma: PrismaService) {}

    create(creatorId: number, createLeaveDto: CreateLeaveRequestDto) {
        return this.prisma.leaveRequest.create({
            data: {
                ...createLeaveDto,
                startDate: new Date(createLeaveDto.startDate),
                endDate: new Date(createLeaveDto.endDate),
                createdById: creatorId,
            }
        });
    }
}