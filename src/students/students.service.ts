import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class StudentsService {
    constructor(private prisma: PrismaService) {}

    // 根據 classId 查詢學生
    findAllByClass(classId: number) {
        return this.prisma.student.findMany({
            where: {
                enrollments: {
                    some: {
                        classId: classId,
                    },
                },
            },
        });
    }
}