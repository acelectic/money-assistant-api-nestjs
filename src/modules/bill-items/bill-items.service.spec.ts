import { describe, it, expect, vi, beforeEach } from 'vitest'
import { BillItemsService } from './bill-items.service'
import { TransactionType } from '@prisma/client'

const mockPrisma = {
  billMember: {
    findUnique: vi.fn(),
  },
  billItem: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  billItemSplitter: {
    deleteMany: vi.fn(),
    createMany: vi.fn(),
  },
  transaction: {
    createMany: vi.fn(),
  },
}

describe('BillItemsService', () => {
  let service: BillItemsService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new BillItemsService(mockPrisma as any)
  })

  describe('create', () => {
    it('should calculate shareAmount = amount / splitterCount correctly', async () => {
      const billId = 'bill-1'
      const userId = 'user-1'
      const dto = {
        name: 'Pizza',
        amount: 300,
        payerId: 'user-1',
        splitterIds: ['user-1', 'user-2', 'user-3'],
      }
      const expectedShareAmount = 300 / 3 // 100

      mockPrisma.billMember.findUnique.mockResolvedValue({ billId, userId })
      const createdItem = {
        id: 'item-1',
        billId,
        name: dto.name,
        amount: dto.amount,
        payerId: dto.payerId,
        payer: { id: dto.payerId },
        splitters: dto.splitterIds.map((uid) => ({
          userId: uid,
          shareAmount: expectedShareAmount,
          user: { id: uid },
        })),
      }
      mockPrisma.billItem.create.mockResolvedValue(createdItem)
      mockPrisma.transaction.createMany.mockResolvedValue({ count: 3 })

      const result = await service.create(billId, userId, dto as any)

      expect(mockPrisma.billItem.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            splitters: {
              create: dto.splitterIds.map((uid) => ({ userId: uid, shareAmount: expectedShareAmount })),
            },
          }),
        }),
      )
      expect(result).toEqual(createdItem)
    })

    it('should auto-create Transaction (EXPENSE) for each splitter', async () => {
      const billId = 'bill-1'
      const userId = 'user-1'
      const dto = {
        name: 'Dinner',
        amount: 200,
        payerId: 'user-1',
        splitterIds: ['user-1', 'user-2'],
      }
      const expectedShareAmount = 200 / 2 // 100

      mockPrisma.billMember.findUnique.mockResolvedValue({ billId, userId })
      const createdItem = {
        id: 'item-2',
        billId,
        name: dto.name,
        amount: dto.amount,
        payerId: dto.payerId,
        payer: { id: dto.payerId },
        splitters: [],
      }
      mockPrisma.billItem.create.mockResolvedValue(createdItem)
      mockPrisma.transaction.createMany.mockResolvedValue({ count: 2 })

      await service.create(billId, userId, dto as any)

      expect(mockPrisma.transaction.createMany).toHaveBeenCalledWith({
        data: dto.splitterIds.map((uid) => ({
          userId: uid,
          type: TransactionType.EXPENSE,
          amount: expectedShareAmount,
          category: 'บิล',
          date: expect.any(Date),
          billItemId: createdItem.id,
        })),
      })
    })
  })
})
