import { Controller, Get, UseGuards } from '@nestjs/common'
import type { User } from '@prisma/client'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { SavingService } from './saving.service'

@Controller('saving')
@UseGuards(JwtAuthGuard)
export class SavingController {
  constructor(private savingService: SavingService) {}

  @Get()
  async findAll(@CurrentUser() user: User) {
    const data = await this.savingService.findAll(user.id)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Get('summary')
  async getSummary(@CurrentUser() user: User) {
    const data = await this.savingService.getSummary(user.id)
    return { data, message: 'OK', statusCode: 200 }
  }
}
