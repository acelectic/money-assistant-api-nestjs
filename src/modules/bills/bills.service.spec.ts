import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ForbiddenException, NotFoundException } from '@nestjs/common'
import { BillsService } from './bills.service'

const mockPrisma = {
  bill: {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
  billMember: {
    create: vi.fn(),
    delete: vi.fn(),
  },
}

describe('BillsService', () => {
  let service: BillsService

  beforeEach(() => {
    vi.clearAllMocks()
    service = new BillsService(mockPrisma as any)
  })

  describe('findAll', () => {
    it('should return only bills where user is a member', async () => {
      const userId = 'user-1'
      const bills = [
        { id: 'bill-1', name: 'Test Bill', members: [{ userId }], items: [] },
      ]
      mockPrisma.bill.findMany.mockResolvedValue(bills)

      const result = await service.findAll(userId)

      expect(mockPrisma.bill.findMany).toHaveBeenCalledWith({
        where: { members: { some: { userId } } },
        include: { members: { include: { user: true } }, items: true },
        orderBy: { createdAt: 'desc' },
      })
      expect(result).toEqual(bills)
    })
  })

  describe('findOne', () => {
    it('should throw NotFoundException if bill not found', async () => {
      mockPrisma.bill.findUnique.mockResolvedValue(null)

      await expect(service.findOne('non-existent', 'user-1')).rejects.toThrow(
        NotFoundException,
      )
    })

    it('should throw ForbiddenException if user is not a member', async () => {
      const bill = {
        id: 'bill-1',
        name: 'Test Bill',
        members: [{ userId: 'other-user' }],
        items: [],
      }
      mockPrisma.bill.findUnique.mockResolvedValue(bill)

      await expect(service.findOne('bill-1', 'user-1')).rejects.toThrow(
        ForbiddenException,
      )
    })

    it('should return bill if user is a member', async () => {
      const userId = 'user-1'
      const bill = {
        id: 'bill-1',
        name: 'Test Bill',
        members: [{ userId }],
        items: [],
      }
      mockPrisma.bill.findUnique.mockResolvedValue(bill)

      const result = await service.findOne('bill-1', userId)
      expect(result).toEqual(bill)
    })
  })

  describe('create', () => {
    it('should create bill and auto-add creator as member', async () => {
      const userId = 'user-1'
      const dto = { name: 'Lunch' }
      const createdBill = {
        id: 'bill-1',
        name: 'Lunch',
        createdBy: userId,
        members: [{ userId, user: { id: userId } }],
      }
      mockPrisma.bill.create.mockResolvedValue(createdBill)

      const result = await service.create(userId, dto as any)

      expect(mockPrisma.bill.create).toHaveBeenCalledWith({
        data: {
          name: dto.name,
          createdBy: userId,
          members: { create: { userId } },
        },
        include: { members: { include: { user: true } } },
      })
      expect(result).toEqual(createdBill)
    })
  })

  describe('remove', () => {
    it('should throw ForbiddenException if user is not the owner', async () => {
      const bill = { id: 'bill-1', createdBy: 'owner-user' }
      mockPrisma.bill.findUnique.mockResolvedValue(bill)

      await expect(service.remove('bill-1', 'non-owner')).rejects.toThrow(
        ForbiddenException,
      )
    })

    it('should delete bill if user is the owner', async () => {
      const userId = 'owner-user'
      const bill = { id: 'bill-1', createdBy: userId }
      mockPrisma.bill.findUnique.mockResolvedValue(bill)
      mockPrisma.bill.delete.mockResolvedValue(bill)

      const result = await service.remove('bill-1', userId)
      expect(mockPrisma.bill.delete).toHaveBeenCalledWith({
        where: { id: 'bill-1' },
      })
      expect(result).toEqual(bill)
    })
  })
})
