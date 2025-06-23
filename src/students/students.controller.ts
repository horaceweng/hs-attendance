// in src/students/students.controller.ts --- FINAL CORRECTED VERSION
import { ClassAccessGuard } from 'src/auth/guards/class-access/class-access.guard'; 
import { Controller, Get, Param, ParseIntPipe, UseGuards, Request } from '@nestjs/common'; // <-- 導入 Request
import { StudentsService } from './students.service';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'), ClassAccessGuard) // ClassAccessGuard 會確保老師只能存取自己的班級
@Controller('students')
export class StudentsController {
    constructor(private readonly studentsService: StudentsService) {}

    @Get('class/:classId')
    // 【修正】雖然 Guard 已經做了檢查，但保持 findAllByClass 的呼叫方式即可
    // Guard 會在 Service 方法被呼叫前就攔截掉未授權的請求
    findAllByClass(@Param('classId', ParseIntPipe) classId: number) {
        return this.studentsService.findAllByClass(classId);
    }
}