import { Module } from '@nestjs/common';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { PrismaModule } from 'src/prisma/prisma.module';


@Module({
  imports: [PrismaModule], // <-- 2. 在這裡加入 PrismaModule，讓此模組可以使用 PrismaService
  controllers: [AttendanceController],
  providers: [AttendanceService]
})
export class AttendanceModule {}
