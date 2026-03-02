import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import type { User } from '@prisma/client'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { FinanceService } from './finance.service'
import type { CreateTransactionDto, UpdateTransactionDto, TransactionQuery } from './finance.service'

@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class FinanceController {
  constructor(private financeService: FinanceService) {}

  @Get()
  async findAll(@CurrentUser() user: User, @Query() query: TransactionQuery) {
    const data = await this.financeService.findAll(user.id, query)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Post()
  async create(@CurrentUser() user: User, @Body() dto: CreateTransactionDto) {
    const data = await this.financeService.create(user.id, dto)
    return { data, message: 'Created', statusCode: 201 }
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateTransactionDto,
  ) {
    const data = await this.financeService.update(id, user.id, dto)
    return { data, message: 'Updated', statusCode: 200 }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@CurrentUser() user: User, @Param('id') id: string) {
    await this.financeService.remove(id, user.id)
    return { data: null, message: 'Deleted', statusCode: 200 }
  }
}
