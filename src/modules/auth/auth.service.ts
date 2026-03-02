import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../prisma/prisma.service'
import { User } from '@prisma/client'
import axios from 'axios'
import type { StringValue } from 'ms'
import { addDays } from '../common/utils/date.util'

interface LineProfile {
  userId: string
  displayName: string
  pictureUrl?: string
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  async loginWithLine(lineAccessToken: string) {
    const profile = await this.verifyLineToken(lineAccessToken)

    const user = await this.prisma.user.upsert({
      where: { lineUserId: profile.userId },
      update: { displayName: profile.displayName, pictureUrl: profile.pictureUrl },
      create: {
        lineUserId: profile.userId,
        displayName: profile.displayName,
        pictureUrl: profile.pictureUrl,
      },
    })

    return this.issueTokens(user)
  }

  async refresh(user: User) {
    return this.issueTokens(user)
  }

  async logout(userId: string, token: string) {
    await this.prisma.refreshToken.deleteMany({
      where: { userId, token },
    })
  }

  private async issueTokens(user: User) {
    const payload = { sub: user.id }

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: (process.env.ACCESS_TOKEN_EXPIRES ?? '15m') as StringValue,
    })

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: (process.env.REFRESH_TOKEN_EXPIRES ?? '30d') as StringValue,
    })

    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: addDays(new Date(), 30),
      },
    })

    return { accessToken, refreshToken, user }
  }

  private async verifyLineToken(accessToken: string): Promise<LineProfile> {
    try {
      const { data } = await axios.get<LineProfile>(
        'https://api.line.me/v2/profile',
        { headers: { Authorization: `Bearer ${accessToken}` } },
      )
      return data
    } catch {
      throw new UnauthorizedException('Invalid LINE access token')
    }
  }
}
