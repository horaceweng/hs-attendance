import { Controller, Get, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { StudentsService } from './students.service';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('students')
export class StudentsController {
    constructor(private readonly studentsService: StudentsService) {}

    @Get('class/:classId') // GET /students/class/1
    findAllByClass(@Param('classId', ParseIntPipe) classId: number) {
        return this.studentsService.findAllByClass(classId);
    }
}