import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { LeavesService } from './leaves.service';
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('leaves')
export class LeavesController {
  constructor(private readonly leavesService: LeavesService) {}

  @Post()
  create(@Request() req, @Body() createLeaveDto: CreateLeaveRequestDto) {
    const creatorId = req.user.userId; // 從 JWT 取得操作者 ID
    return this.leavesService.create(creatorId, createLeaveDto);
  }
}