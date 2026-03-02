import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOkResponse } from '@nestjs/swagger'
import type { User } from '@prisma/client'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { ReportService } from './report.service'
import { ReportQueryDto } from './dto/report-query.dto'

@ApiTags('report')
@ApiBearerAuth()
@Controller('report')
@UseGuards(JwtAuthGuard)
export class ReportController {
  constructor(private reportService: ReportService) {}

  @Get('monthly')
  @ApiOkResponse({ description: 'Monthly income/expense summary' })
  async getMonthly(@CurrentUser() user: User, @Query() query: ReportQueryDto) {
    const now = new Date()
    const year = query.year ?? now.getFullYear()
    const month = query.month ?? now.getMonth() + 1
    const data = await this.reportService.getMonthly(user.id, year, month)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Get('category')
  @ApiOkResponse({ description: 'Expense breakdown by category' })
  async getByCategory(@CurrentUser() user: User, @Query() query: ReportQueryDto) {
    const now = new Date()
    const year = query.year ?? now.getFullYear()
    const month = query.month ?? now.getMonth() + 1
    const data = await this.reportService.getByCategory(user.id, year, month)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Get('compare')
  @ApiOkResponse({ description: 'Compare current vs previous month' })
  async compare(@CurrentUser() user: User, @Query() query: ReportQueryDto) {
    const now = new Date()
    const year = query.year ?? now.getFullYear()
    const month = query.month ?? now.getMonth() + 1
    const data = await this.reportService.compare(user.id, year, month)
    return { data, message: 'OK', statusCode: 200 }
  }
}
