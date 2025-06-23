// in src/attendance/attendance.controller.ts
import { Controller, Get, Post, Body, Param, ParseIntPipe, Query, UseGuards, Request } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { AuthGuard } from '@nestjs/passport';
import { SubmitClassAttendanceDto } from './dto/submit-attendance.dto';

@UseGuards(AuthGuard('jwt'))
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get('class/:classId')
  getAttendanceForClass(
    @Param('classId', ParseIntPipe) classId: number,
    @Query('date') dateString: string,
  ) {
    const date = dateString ? new Date(dateString) : new Date();
    return this.attendanceService.getAttendanceForClass(classId, date);
  }

  @Post('class/:classId')
  recordClassAttendance(
      @Request() req,
      @Param('classId', ParseIntPipe) classId: number,
      @Body() submitDto: SubmitClassAttendanceDto
  ) {
      const creatorId = req.user.userId;
      return this.attendanceService.recordClassAttendance(classId, creatorId, submitDto);
  }
}