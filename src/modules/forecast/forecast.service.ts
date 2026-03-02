import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { TransactionType, ForecastFrequency } from '@prisma/client'
import { CreateForecastItemDto } from './dto/create-forecast-item.dto'
import { UpdateForecastItemDto } from './dto/update-forecast-item.dto'

@Injectable()
export class ForecastService {
  constructor(private prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.forecastItem.findMany({ where: { userId }, orderBy: { startDate: 'asc' } })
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

    const [pastExpenses, pastIncome, forecastItems] = await Promise.all([
      this.prisma.transaction.findMany({
        where: { userId, type: TransactionType.EXPENSE, date: { gte: threeMonthsAgo } },
      }),
      this.prisma.transaction.findMany({
        where: { userId, type: TransactionType.INCOME, date: { gte: threeMonthsAgo } },
      }),
      this.prisma.forecastItem.findMany({ where: { userId } }),
    ])

    const avgMonthlyExpense = pastExpenses.reduce((s, t) => s + Number(t.amount), 0) / 3
    const avgMonthlyIncome = pastIncome.reduce((s, t) => s + Number(t.amount), 0) / 3

    return Array.from({ length: 12 }, (_, i) => {
      const date = new Date(now.getFullYear(), now.getMonth() + i, 1)
      const year = date.getFullYear()
      const month = date.getMonth() + 1

      let extraExpense = 0
      let extraIncome = 0

      for (const item of forecastItems) {
        const end = item.endDate
        if (end && date > end) continue
        if (date < new Date(item.startDate.getFullYear(), item.startDate.getMonth(), 1)) continue

        const monthly = this.toMonthlyAmount(Number(item.amount), item.frequency)
        if (item.type === TransactionType.EXPENSE) extraExpense += monthly
        else extraIncome += monthly
      }

      const projectedIncome = avgMonthlyIncome + extraIncome
      const projectedExpense = avgMonthlyExpense + extraExpense
      const netBalance = projectedIncome - projectedExpense
      return { year, month, projectedIncome, projectedExpense, netBalance, isNegative: netBalance < 0 }
    })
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
