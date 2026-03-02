import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { TransactionType, ForecastFrequency } from '@prisma/client'

export interface CreateForecastItemDto {
  name: string
  amount: number
  type: TransactionType
  frequency: ForecastFrequency
  startDate: string
  endDate?: string
}

export interface UpdateForecastItemDto {
  name?: string
  amount?: number
  type?: TransactionType
  frequency?: ForecastFrequency
  startDate?: string
  endDate?: string | null
}

@Injectable()
export class ForecastService {
  constructor(private prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.forecastItem.findMany({
      where: { userId },
      orderBy: { startDate: 'asc' },
    })
  }

  create(userId: string, dto: CreateForecastItemDto) {
    return this.prisma.forecastItem.create({
      data: {
        userId,
        name: dto.name,
        amount: dto.amount,
        type: dto.type,
        frequency: dto.frequency,
        startDate: new Date(dto.startDate),
        endDate: dto.endDate ? new Date(dto.endDate) : null,
      },
    })
  }

  async update(id: string, userId: string, dto: UpdateForecastItemDto) {
    await this.assertOwner(id, userId)
    return this.prisma.forecastItem.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.amount !== undefined && { amount: dto.amount }),
        ...(dto.type && { type: dto.type }),
        ...(dto.frequency && { frequency: dto.frequency }),
        ...(dto.startDate && { startDate: new Date(dto.startDate) }),
        ...(dto.endDate !== undefined && {
          endDate: dto.endDate ? new Date(dto.endDate) : null,
        }),
      },
    })
  }

  async remove(id: string, userId: string) {
    await this.assertOwner(id, userId)
    return this.prisma.forecastItem.delete({ where: { id } })
  }

  async getProjection(userId: string) {
    const now = new Date()
    const threeMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 3, 1)

    // Average monthly expense from last 3 months
    const pastExpenses = await this.prisma.transaction.findMany({
      where: { userId, type: TransactionType.EXPENSE, date: { gte: threeMonthsAgo } },
    })
    const avgMonthlyExpense =
      pastExpenses.reduce((sum, t) => sum + Number(t.amount), 0) / 3

    // Average monthly income from last 3 months
    const pastIncome = await this.prisma.transaction.findMany({
      where: { userId, type: TransactionType.INCOME, date: { gte: threeMonthsAgo } },
    })
    const avgMonthlyIncome =
      pastIncome.reduce((sum, t) => sum + Number(t.amount), 0) / 3

    const forecastItems = await this.prisma.forecastItem.findMany({ where: { userId } })

    const months: Array<{
      year: number
      month: number
      projectedIncome: number
      projectedExpense: number
      netBalance: number
      isNegative: boolean
    }> = []

    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() + i, 1)
      const year = date.getFullYear()
      const month = date.getMonth() + 1

      let extraExpense = 0
      let extraIncome = 0

      for (const item of forecastItems) {
        const start = item.startDate
        const end = item.endDate
        if (end && date > end) continue
        if (date < new Date(start.getFullYear(), start.getMonth(), 1)) continue

        const monthlyAmount = this.toMonthlyAmount(Number(item.amount), item.frequency)
        if (item.type === TransactionType.EXPENSE) extraExpense += monthlyAmount
        else extraIncome += monthlyAmount
      }

      const projectedIncome = avgMonthlyIncome + extraIncome
      const projectedExpense = avgMonthlyExpense + extraExpense
      const netBalance = projectedIncome - projectedExpense

      months.push({ year, month, projectedIncome, projectedExpense, netBalance, isNegative: netBalance < 0 })
    }

    return months
  }

  private toMonthlyAmount(amount: number, frequency: ForecastFrequency): number {
    if (frequency === ForecastFrequency.MONTHLY) return amount
    if (frequency === ForecastFrequency.YEARLY) return amount / 12
    return 0
  }

  private async assertOwner(id: string, userId: string) {
    const item = await this.prisma.forecastItem.findUnique({ where: { id } })
    if (!item) throw new NotFoundException('Forecast item not found')
    if (item.userId !== userId) throw new ForbiddenException()
  }
}
