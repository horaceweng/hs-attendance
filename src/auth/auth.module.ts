// in src/auth/auth.module.ts
import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PrismaModule } from 'src/prisma/prisma.module'; // <-- 1. 導入
import { LocalStrategy } from './local.strategy'; // <-- 導入
import { JwtStrategy } from './jwt.strategy'; // <-- 導入

@Module({
  imports: [
    PrismaModule, // <-- 2. 加入到 imports 陣列
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1d' }, // token 過期時間設定為 1 天
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, LocalStrategy, JwtStrategy], // <-- 加入到 providers
})
export class AuthModule {}