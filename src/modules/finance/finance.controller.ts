import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, Query, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOkResponse, ApiCreatedResponse } from '@nestjs/swagger'
import type { User } from '@prisma/client'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { FinanceService } from './finance.service'
import { CreateTransactionDto } from './dto/create-transaction.dto'
import { UpdateTransactionDto } from './dto/update-transaction.dto'
import { TransactionQueryDto } from './dto/transaction-query.dto'

@ApiTags('transactions')
@ApiBearerAuth()
@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class FinanceController {
  constructor(private financeService: FinanceService) {}

  @Get()
  @ApiOkResponse({ description: 'List transactions' })
  async findAll(@CurrentUser() user: User, @Query() query: TransactionQueryDto) {
    const data = await this.financeService.findAll(user.id, query)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Post()
  @ApiCreatedResponse({ description: 'Transaction created' })
  async create(@CurrentUser() user: User, @Body() dto: CreateTransactionDto) {
    const data = await this.financeService.create(user.id, dto)
    return { data, message: 'Created', statusCode: 201 }
  }

  @Patch(':id')
  @ApiOkResponse({ description: 'Transaction updated' })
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
  @ApiOkResponse({ description: 'Transaction deleted' })
  async remove(@CurrentUser() user: User, @Param('id') id: string) {
    await this.financeService.remove(id, user.id)
    return { data: null, message: 'Deleted', statusCode: 200 }
  }
}
