import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import type { User } from '@prisma/client'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { ReportService } from './report.service'

interface ReportQuery {
  year?: string
  month?: string
}

@Controller('report')
@UseGuards(JwtAuthGuard)
export class ReportController {
  constructor(private reportService: ReportService) {}

  @Get('monthly')
  async getMonthly(@CurrentUser() user: User, @Query() query: ReportQuery) {
    const now = new Date()
    const year = query.year ? Number(query.year) : now.getFullYear()
    const month = query.month ? Number(query.month) : now.getMonth() + 1
    const data = await this.reportService.getMonthly(user.id, year, month)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Get('category')
  async getByCategory(@CurrentUser() user: User, @Query() query: ReportQuery) {
    const now = new Date()
    const year = query.year ? Number(query.year) : now.getFullYear()
    const month = query.month ? Number(query.month) : now.getMonth() + 1
    const data = await this.reportService.getByCategory(user.id, year, month)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Get('compare')
  async compare(@CurrentUser() user: User, @Query() query: ReportQuery) {
    const now = new Date()
    const year = query.year ? Number(query.year) : now.getFullYear()
    const month = query.month ? Number(query.month) : now.getMonth() + 1
    const data = await this.reportService.compare(user.id, year, month)
    return { data, message: 'OK', statusCode: 200 }
  }
}
