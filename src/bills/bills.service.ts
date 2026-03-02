import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { BillStatus } from '@prisma/client'

export interface CreateBillDto {
  name: string
}

export interface UpdateBillDto {
  name?: string
  status?: BillStatus
}

@Injectable()
export class BillsService {
  constructor(private prisma: PrismaService) {}

  findAll(userId: string) {
    return this.prisma.bill.findMany({
      where: { members: { some: { userId } } },
      include: { members: { include: { user: true } }, items: true },
      orderBy: { createdAt: 'desc' },
    })
  }

  async findOne(billId: string, userId: string) {
    const bill = await this.prisma.bill.findUnique({
      where: { id: billId },
      include: {
        members: { include: { user: true } },
        items: { include: { payer: true, splitters: { include: { user: true } } } },
      },
    })
    if (!bill) throw new NotFoundException('Bill not found')
    const isMember = bill.members.some((m) => m.userId === userId)
    if (!isMember) throw new ForbiddenException()
    return bill
  }

  create(userId: string, dto: CreateBillDto) {
    return this.prisma.bill.create({
      data: {
        name: dto.name,
        createdBy: userId,
        members: { create: { userId } },
      },
      include: { members: { include: { user: true } } },
    })
  }

  async update(billId: string, userId: string, dto: UpdateBillDto) {
    await this.assertOwner(billId, userId)
    return this.prisma.bill.update({ where: { id: billId }, data: dto })
  }

  async remove(billId: string, userId: string) {
    await this.assertOwner(billId, userId)
    return this.prisma.bill.delete({ where: { id: billId } })
  }

  async addMember(billId: string, requesterId: string, targetUserId: string) {
    await this.assertOwner(billId, requesterId)
    return this.prisma.billMember.create({ data: { billId, userId: targetUserId } })
  }

  async removeMember(billId: string, requesterId: string, targetUserId: string) {
    await this.assertOwner(billId, requesterId)
    return this.prisma.billMember.delete({
      where: { billId_userId: { billId, userId: targetUserId } },
    })
  }

  private async assertOwner(billId: string, userId: string) {
    const bill = await this.prisma.bill.findUnique({ where: { id: billId } })
    if (!bill) throw new NotFoundException('Bill not found')
    if (bill.createdBy !== userId) throw new ForbiddenException()
  }
}
