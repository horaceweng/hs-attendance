// in src/leave-types/leave-types.controller.ts
import { Controller, Get, UseGuards } from '@nestjs/common';
import { LeaveTypesService } from './leave-types.service';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt')) // 保護此路由，需要登入才能存取
@Controller('leave-types')  // 設定此 Controller 的基礎路徑為 /leave-types
export class LeaveTypesController {
  constructor(private readonly leaveTypesService: LeaveTypesService) {}

  @Get() // 對應到 GET /leave-types 請求
  findAll() {
    return this.leaveTypesService.findAll();
  }
}