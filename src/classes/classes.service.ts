// in src/classes/classes.service.ts --- FINALIZED LOGIC
import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ClassesService {
    constructor(private prisma: PrismaService) {}

    // 確保 user 參數有明確的型別
    findAll(user: { userId: number; role: string }) {
        console.log('[ClassesService] Received user for filtering:', user);

        if (user.role === 'GA_specialist') {
            console.log('[ClassesService] User is GA Specialist, returning all classes.');
            return this.prisma.class.findMany({
                orderBy: { id: 'asc' },
            });
        }

        if (user.role === 'teacher') {
            console.log(`[ClassesService] User is Teacher, finding classes for teacherId: ${user.userId}`);
            return this.prisma.class.findMany({
                where: {
                    teacherAssignments: {
                        some: {
                            teacherId: user.userId,
                            isActive: true,
                        },
                    },
                },
                orderBy: { id: 'asc' },
            });
        }

        console.log('[ClassesService] User role not recognized, returning empty array.');
        return [];
    }
}