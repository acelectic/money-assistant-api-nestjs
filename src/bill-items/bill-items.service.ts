import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { TransactionType } from '@prisma/client'

export interface CreateBillItemDto {
  name: string
  amount: number
  payerId: string
  splitterIds: string[]
}

export interface UpdateBillItemDto {
  name?: string
  amount?: number
  payerId?: string
  splitterIds?: string[]
}

@Injectable()
export class BillItemsService {
  constructor(private prisma: PrismaService) {}

  async findAll(billId: string, userId: string) {
    await this.assertMember(billId, userId)
    return this.prisma.billItem.findMany({
      where: { billId },
      include: { payer: true, splitters: { include: { user: true } } },
    })
  }

  async create(billId: string, userId: string, dto: CreateBillItemDto) {
    await this.assertMember(billId, userId)

    const shareAmount = dto.amount / dto.splitterIds.length

    const item = await this.prisma.billItem.create({
      data: {
        billId,
        name: dto.name,
        amount: dto.amount,
        payerId: dto.payerId,
        splitters: {
          create: dto.splitterIds.map((uid) => ({
            userId: uid,
            shareAmount,
          })),
        },
      },
      include: { payer: true, splitters: { include: { user: true } } },
    })

    // Auto-create EXPENSE transactions for each splitter
    await this.prisma.transaction.createMany({
      data: dto.splitterIds.map((uid) => ({
        userId: uid,
        type: TransactionType.EXPENSE,
        amount: shareAmount,
        category: 'บิล',
        date: new Date(),
        billItemId: item.id,
      })),
    })

    return item
  }

  async update(billId: string, itemId: string, userId: string, dto: UpdateBillItemDto) {
    await this.assertMember(billId, userId)

    const item = await this.prisma.billItem.findUnique({ where: { id: itemId } })
    if (!item) throw new NotFoundException('Bill item not found')

    const amount = dto.amount ?? Number(item.amount)
    const splitterIds = dto.splitterIds

    if (splitterIds) {
      await this.prisma.billItemSplitter.deleteMany({ where: { billItemId: itemId } })
      const shareAmount = amount / splitterIds.length
      await this.prisma.billItemSplitter.createMany({
        data: splitterIds.map((uid) => ({ billItemId: itemId, userId: uid, shareAmount })),
      })
    }

    return this.prisma.billItem.update({
      where: { id: itemId },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.amount && { amount: dto.amount }),
        ...(dto.payerId && { payerId: dto.payerId }),
      },
      include: { payer: true, splitters: { include: { user: true } } },
    })
  }

  async remove(billId: string, itemId: string, userId: string) {
    await this.assertMember(billId, userId)
    return this.prisma.billItem.delete({ where: { id: itemId } })
  }

  private async assertMember(billId: string, userId: string) {
    const member = await this.prisma.billMember.findUnique({
      where: { billId_userId: { billId, userId } },
    })
    if (!member) throw new ForbiddenException()
  }
}
