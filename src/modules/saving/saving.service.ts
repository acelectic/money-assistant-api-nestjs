import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class SavingService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string) {
    return this.prisma.savingRecord.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })
  }

  async getSummary(userId: string) {
    const records = await this.prisma.savingRecord.findMany({ where: { userId } })

    const totalMyAmount = records.reduce((sum, r) => sum + Number(r.myAmount), 0)
    const totalSavingAmount = records.reduce((sum, r) => sum + Number(r.savingAmount), 0)

    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } })

    return {
      totalMyAmount,
      totalSavingAmount,
      savingPercent: user.savingPercent,
      recordCount: records.length,
    }
  }
}
