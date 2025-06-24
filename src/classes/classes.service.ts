// in src/classes/classes.service.ts --- FINAL DEBUGGING VERSION

import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ClassesService {
    constructor(private prisma: PrismaService) {}

    findAll(user: { userId: number; role: string }) {
        // 【偵錯日誌】將收到的 user 物件完整印出
        console.log('[ClassesService] Starting findAll. Received user object:', JSON.stringify(user));

        if (!user || !user.role) {
            console.log('[ClassesService] User object or user.role is missing. Returning empty array.');
            return [];
        }

        if (user.role === 'GA_specialist') {
            console.log('[ClassesService] Condition met: user.role is GA_specialist. Returning all classes.');
            return this.prisma.class.findMany({
                orderBy: { id: 'asc' },
            });
        }

        if (user.role === 'teacher') {
            console.log(`[ClassesService] Condition met: user.role is teacher. Querying classes for teacherId: ${user.userId}`);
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

        console.log(`[ClassesService] No condition met for role: ${user.role}. Returning empty array.`);
        return [];
    }
}