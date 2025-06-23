// in src/leave-types/leave-types.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class LeaveTypesService {
    constructor(private prisma: PrismaService) {}

    findAll() {
        // 從資料庫中查詢所有 leaveType 紀錄
        return this.prisma.leaveType.findMany();
    }
}