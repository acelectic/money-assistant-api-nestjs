import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ReportService } from './report.service'
import { TransactionType } from '@prisma/client'

const mockPrisma = {
  transaction: {
    findMany: vi.fn(),
  },
}

describe('ReportService', () => {
  let service: ReportService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new ReportService(mockPrisma as any)
  })

  describe('getMonthly', () => {
    it('should return correct income and expense totals', async () => {
      const transactions = [
        { type: TransactionType.INCOME, amount: { toString: () => '5000' } },
        { type: TransactionType.INCOME, amount: { toString: () => '2000' } },
        { type: TransactionType.EXPENSE, amount: { toString: () => '1000' } },
        { type: TransactionType.EXPENSE, amount: { toString: () => '500' } },
      ]

      // ReportService uses Number(t.amount) directly; Prisma Decimal satisfies Number()
      // We mock as plain objects with numeric-coercible amount
      mockPrisma.transaction.findMany.mockResolvedValue(
        transactions.map((t) => ({ ...t, amount: Number(t.amount.toString()) })),
      )

      const result = await service.getMonthly('user-1', 2025, 3)

      expect(result.totalIncome).toBe(7000)
      expect(result.totalExpense).toBe(1500)
      expect(result.net).toBe(5500)
      expect(result.year).toBe(2025)
      expect(result.month).toBe(3)
    })

    it('should return zeros when there are no transactions', async () => {
      mockPrisma.transaction.findMany.mockResolvedValue([])

      const result = await service.getMonthly('user-1', 2025, 3)

      expect(result.totalIncome).toBe(0)
      expect(result.totalExpense).toBe(0)
      expect(result.net).toBe(0)
    })
  })

  describe('getByCategory', () => {
    it('should return categories with correct percentage calculations', async () => {
      mockPrisma.transaction.findMany.mockResolvedValue([
        { type: TransactionType.EXPENSE, category: 'อาหาร', amount: 600 },
        { type: TransactionType.EXPENSE, category: 'เดินทาง', amount: 400 },
        { type: TransactionType.INCOME, category: 'เงินเดือน', amount: 5000 },
      ])

      const result = await service.getByCategory('user-1', 2025, 3)

      expect(result.totalExpense).toBe(1000)

      const food = result.categories.find((c) => c.category === 'อาหาร')
      const travel = result.categories.find((c) => c.category === 'เดินทาง')

      expect(food).toBeDefined()
      expect(food!.amount).toBe(600)
      expect(food!.percent).toBe(60)

      expect(travel).toBeDefined()
      expect(travel!.amount).toBe(400)
      expect(travel!.percent).toBe(40)
    })

    it('should return 0% for all categories when totalExpense is 0', async () => {
      mockPrisma.transaction.findMany.mockResolvedValue([
        { type: TransactionType.INCOME, category: 'เงินเดือน', amount: 5000 },
      ])

      const result = await service.getByCategory('user-1', 2025, 3)

      expect(result.totalExpense).toBe(0)
      expect(result.categories).toHaveLength(0)
    })
  })
})
