import { describe, it, expect, vi, beforeEach } from 'vitest'
import { SavingService } from './saving.service'

const mockPrisma = {
  savingRecord: {
    findMany: vi.fn(),
  },
  user: {
    findUniqueOrThrow: vi.fn(),
  },
}

describe('SavingService', () => {
  let service: SavingService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new SavingService(mockPrisma as any)
  })

  describe('getSummary', () => {
    it('should return correct totalMyAmount and totalSavingAmount', async () => {
      const userId = 'user-1'

      mockPrisma.savingRecord.findMany.mockResolvedValue([
        { myAmount: 10000, savingAmount: 2000 },
        { myAmount: 5000, savingAmount: 1000 },
        { myAmount: 3000, savingAmount: 600 },
      ])

      mockPrisma.user.findUniqueOrThrow.mockResolvedValue({
        id: userId,
        savingPercent: 20,
      })

      const result = await service.getSummary(userId)

      expect(result.totalMyAmount).toBe(18000)
      expect(result.totalSavingAmount).toBe(3600)
      expect(result.savingPercent).toBe(20)
      expect(result.recordCount).toBe(3)
    })

    it('should return zeros when user has no saving records', async () => {
      const userId = 'user-1'

      mockPrisma.savingRecord.findMany.mockResolvedValue([])
      mockPrisma.user.findUniqueOrThrow.mockResolvedValue({
        id: userId,
        savingPercent: 20,
      })

      const result = await service.getSummary(userId)

      expect(result.totalMyAmount).toBe(0)
      expect(result.totalSavingAmount).toBe(0)
      expect(result.recordCount).toBe(0)
    })
  })
})
