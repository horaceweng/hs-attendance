// in src/classes/classes.controller.ts --- CONFIRMED
import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { ClassesService } from './classes.service';
import { AuthGuard } from '@nestjs/passport';

@UseGuards(AuthGuard('jwt'))
@Controller('classes')
export class ClassesController {
    constructor(private readonly classesService: ClassesService) {}

    @Get()
    findAll(@Request() req) {
        console.log('[ClassesController] Handling GET /classes request.');
        return this.classesService.findAll(req.user);
    }
}