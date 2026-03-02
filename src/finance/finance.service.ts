import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { TransactionType } from '@prisma/client'

export interface CreateTransactionDto {
  type: TransactionType
  amount: number
  category: string
  note?: string
  date: string
}

export interface UpdateTransactionDto {
  type?: TransactionType
  amount?: number
  category?: string
  note?: string
  date?: string
}

export interface TransactionQuery {
  month?: number
  year?: number
  type?: TransactionType
  category?: string
}

@Injectable()
export class FinanceService {
  constructor(private prisma: PrismaService) {}

  findAll(userId: string, query: TransactionQuery) {
    const where: Record<string, unknown> = { userId }

    if (query.type) where.type = query.type
    if (query.category) where.category = query.category

    if (query.month || query.year) {
      const year = query.year ?? new Date().getFullYear()
      const month = query.month ?? new Date().getMonth() + 1
      where.date = {
        gte: new Date(year, month - 1, 1),
        lt: new Date(year, month, 1),
      }
    }

    return this.prisma.transaction.findMany({
      where,
      orderBy: { date: 'desc' },
    })
  }

  create(userId: string, dto: CreateTransactionDto) {
    return this.prisma.transaction.create({
      data: {
        userId,
        type: dto.type,
        amount: dto.amount,
        category: dto.category,
        note: dto.note,
        date: new Date(dto.date),
      },
    })
  }

  async update(id: string, userId: string, dto: UpdateTransactionDto) {
    await this.assertOwner(id, userId)
    return this.prisma.transaction.update({
      where: { id },
      data: {
        ...(dto.type && { type: dto.type }),
        ...(dto.amount !== undefined && { amount: dto.amount }),
        ...(dto.category && { category: dto.category }),
        ...(dto.note !== undefined && { note: dto.note }),
        ...(dto.date && { date: new Date(dto.date) }),
      },
    })
  }

  async remove(id: string, userId: string) {
    await this.assertOwner(id, userId)
    return this.prisma.transaction.delete({ where: { id } })
  }

  private async assertOwner(id: string, userId: string) {
    const tx = await this.prisma.transaction.findUnique({ where: { id } })
    if (!tx) throw new NotFoundException('Transaction not found')
    if (tx.userId !== userId) throw new ForbiddenException()
  }
}
