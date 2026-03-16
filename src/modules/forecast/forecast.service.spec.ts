import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ForecastService } from './forecast.service'
import { TransactionType, ForecastFrequency } from '@prisma/client'

const mockPrisma = {
  forecastItem: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  transaction: {
    findMany: vi.fn(),
  },
}

describe('ForecastService', () => {
  let service: ForecastService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new ForecastService(mockPrisma as any)
  })

  describe('getProjection', () => {
    it('should return an array of 12 months', async () => {
      mockPrisma.transaction.findMany.mockResolvedValue([])
      mockPrisma.forecastItem.findMany.mockResolvedValue([])

      const result = await service.getProjection('user-1')

      expect(result).toHaveLength(12)
      result.forEach((item) => {
        expect(item).toHaveProperty('year')
        expect(item).toHaveProperty('month')
        expect(item).toHaveProperty('projectedIncome')
        expect(item).toHaveProperty('projectedExpense')
        expect(item).toHaveProperty('netBalance')
        expect(item).toHaveProperty('isNegative')
      })
    })

    it('should mark months with negative projected balance as isNegative = true', async () => {
      // No income, but a large expense forecast → every month will be negative
      mockPrisma.transaction.findMany.mockResolvedValue([])

      const now = new Date()
      mockPrisma.forecastItem.findMany.mockResolvedValue([
        {
          id: 'fi-1',
          userId: 'user-1',
          name: 'Rent',
          amount: { toString: () => '5000' },
          type: TransactionType.EXPENSE,
          frequency: ForecastFrequency.MONTHLY,
          startDate: new Date(now.getFullYear(), now.getMonth(), 1),
          endDate: null,
        },
      ])

      const result = await service.getProjection('user-1')

      // All months should be negative since there is no income and a 5000 expense
      result.forEach((item) => {
        expect(item.isNegative).toBe(true)
        expect(item.netBalance).toBeLessThan(0)
      })
    })

    it('should apply YEARLY frequency items as amount / 12 per month', async () => {
      mockPrisma.transaction.findMany.mockResolvedValue([])

      const now = new Date()
      const yearlyAmount = 12000
      mockPrisma.forecastItem.findMany.mockResolvedValue([
        {
          id: 'fi-2',
          userId: 'user-1',
          name: 'Insurance',
          amount: { toString: () => String(yearlyAmount) },
          type: TransactionType.EXPENSE,
          frequency: ForecastFrequency.YEARLY,
          startDate: new Date(now.getFullYear(), now.getMonth(), 1),
          endDate: null,
        },
      ])

      const result = await service.getProjection('user-1')

      // Each month's projected expense should be yearlyAmount / 12 = 1000
      const expectedMonthly = yearlyAmount / 12
      result.forEach((item) => {
        expect(item.projectedExpense).toBeCloseTo(expectedMonthly, 5)
      })
    })
  })
})
