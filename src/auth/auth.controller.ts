// in src/auth/auth.controller.ts
import { Controller, Post, UseGuards, Request, Get } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // POST /auth/login
  @UseGuards(AuthGuard('local'))
  @Post('login')
  async login(@Request() req) {
    // 執行到這裡，代表 LocalStrategy 的 validate 已成功，
    // req.user 中已包含驗證成功的使用者物件
    return this.authService.login(req.user);
  }

  // GET /auth/profile
  // 這個 API 用來測試 JWT 是否有效
  @UseGuards(AuthGuard('jwt'))
  @Get('profile')
  getProfile(@Request() req) {
    // 執行到這裡，代表 JWT 驗證成功
    // req.user 中包含 JwtStrategy validate 回傳的 payload
    return req.user;
  }
}