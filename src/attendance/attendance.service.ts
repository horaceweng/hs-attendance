// in src/attendance/attendance.service.ts --- ADDED CONFLICT PREVENTION

import { Injectable, ForbiddenException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
import { SubmitClassAttendanceDto } from './dto/submit-attendance.dto';

@Injectable()
export class AttendanceService {
    constructor(private prisma: PrismaService) {}

    // getAttendanceForClass 方法保持不變...
    async getAttendanceForClass(classId: number, date: Date) {
        // ... (此處邏輯與上一版相同)
        const students = await this.prisma.student.findMany({
            where: { enrollments: { some: { classId } } },
        });

        if (students.length === 0) return [];
        const studentIds = students.map((s) => s.id);
        const leaveRequests = await this.prisma.leaveRequest.findMany({
            where: {
                studentId: { in: studentIds },
                status: { in: ['approved', 'pending'] },
                startDate: { lte: date },
                endDate: { gte: date },
            },
        });
        const onLeaveStudentIds = new Set(leaveRequests.map((lr) => lr.studentId));
        const attendanceRecords = await this.prisma.attendanceRecord.findMany({
            where: {
                studentId: { in: studentIds },
                attendanceDate: date,
            },
        });
        const attendanceMap = new Map(
            attendanceRecords.map((ar) => [ar.studentId, ar.status]),
        );
        const finalAttendanceList = students.map((student) => {
            let status: string;
            if (onLeaveStudentIds.has(student.id)) {
                status = 'on_leave';
            } else {
                status = attendanceMap.get(student.id) || 'present';
            }
            return {
                studentId: student.id,
                studentName: student.name,
                status: status,
            };
        });
        return finalAttendanceList;
    }

    // 【核心修正】在 recordClassAttendance 方法中加入保護機制
    async recordClassAttendance(classId: number, creatorId: number, dto: SubmitClassAttendanceDto) {
        const { attendanceDate, records } = dto;
        const date = new Date(attendanceDate);

        // 1. 先找出當天所有正在請假 (pending 或 approved) 的學生 ID
        const onLeaveStudentIds = new Set(
            (await this.prisma.leaveRequest.findMany({
                where: {
                    status: { in: ['approved', 'pending'] },
                    // 只需檢查當天有請假申請的學生
                    student: {
                        enrollments: { some: { classId } }
                    },
                    startDate: { lte: date },
                    endDate: { gte: date },
                },
                select: { studentId: true },
            })).map(lr => lr.studentId)
        );

        // 2. 過濾掉前端傳來資料中，所有正在請假的學生
        const recordsToUpsert = records.filter(
            record => !onLeaveStudentIds.has(record.studentId)
        );

        // 3. 只對過濾後的紀錄執行資料庫交易
        return this.prisma.$transaction(
            recordsToUpsert.map((record) => 
                this.prisma.attendanceRecord.upsert({
                    where: {
                        studentId_attendanceDate: {
                            studentId: record.studentId,
                            attendanceDate: date,
                        },
                    },
                    update: { status: record.status, note: record.note },
                    create: {
                        studentId: record.studentId,
                        classId: classId,
                        attendanceDate: date,
                        status: record.status,
                        note: record.note,
                        createdById: creatorId,
                    },
                })
            )
        );
    }
}