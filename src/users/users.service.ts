import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'

export interface UpdateUserDto {
  displayName?: string
  savingPercent?: number
}

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.user.findUniqueOrThrow({ where: { id } })
  }

  update(id: string, dto: UpdateUserDto) {
    return this.prisma.user.update({ where: { id }, data: dto })
  }
}
