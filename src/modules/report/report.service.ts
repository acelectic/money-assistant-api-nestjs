import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { TransactionType } from '@prisma/client'

@Injectable()
export class ReportService {
  constructor(private prisma: PrismaService) {}

  async getMonthly(userId: string, year: number, month: number) {
    const start = new Date(year, month - 1, 1)
    const end = new Date(year, month, 1)

    const transactions = await this.prisma.transaction.findMany({
      where: { userId, date: { gte: start, lt: end } },
    })

    const totalIncome = transactions
      .filter((t) => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + Number(t.amount), 0)

    const totalExpense = transactions
      .filter((t) => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + Number(t.amount), 0)

    return { year, month, totalIncome, totalExpense, net: totalIncome - totalExpense }
  }

  async getByCategory(userId: string, year: number, month: number) {
    const start = new Date(year, month - 1, 1)
    const end = new Date(year, month, 1)

    const transactions = await this.prisma.transaction.findMany({
      where: { userId, date: { gte: start, lt: end } },
    })

    const totalExpense = transactions
      .filter((t) => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + Number(t.amount), 0)

    const categoryMap = new Map<string, number>()
    for (const t of transactions) {
      if (t.type !== TransactionType.EXPENSE) continue
      categoryMap.set(t.category, (categoryMap.get(t.category) ?? 0) + Number(t.amount))
    }

    const categories = Array.from(categoryMap.entries()).map(([category, amount]) => ({
      category,
      amount,
      percent: totalExpense > 0 ? Math.round((amount / totalExpense) * 10000) / 100 : 0,
    }))

    return { year, month, totalExpense, categories }
  }

  async compare(userId: string, year: number, month: number) {
    const prevMonth = month === 1 ? 12 : month - 1
    const prevYear = month === 1 ? year - 1 : year

    const [current, previous] = await Promise.all([
      this.getMonthly(userId, year, month),
      this.getMonthly(userId, prevYear, prevMonth),
    ])

    const incomeDiff = current.totalIncome - previous.totalIncome
    const expenseDiff = current.totalExpense - previous.totalExpense

    return { current, previous, incomeDiff, expenseDiff }
  }
}
