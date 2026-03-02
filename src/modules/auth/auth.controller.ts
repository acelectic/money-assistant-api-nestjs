import {
  Controller, Post, Body, Res, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common'
import { ApiTags, ApiOkResponse } from '@nestjs/swagger'
import type { Response } from 'express'
import type { User } from '@prisma/client'
import { AuthGuard } from '@nestjs/passport'
import { AuthService } from './auth.service'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { LoginDto } from './dto/login.dto'

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ description: 'Login with LINE access token' })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, refreshToken, user } =
      await this.authService.loginWithLine(dto.lineAccessToken)
    this.setRefreshCookie(res, refreshToken)
    return { data: { accessToken, user }, message: 'Login successful', statusCode: 200 }
  }

  @Post('refresh')
  @UseGuards(AuthGuard('jwt-refresh'))
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ description: 'Refresh access token' })
  async refresh(
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ) {
    const { accessToken, refreshToken } = await this.authService.refresh(user)
    this.setRefreshCookie(res, refreshToken)
    return { data: { accessToken }, message: 'Token refreshed', statusCode: 200 }
  }

  @Post('logout')
  @UseGuards(AuthGuard('jwt-refresh'))
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ description: 'Logout and clear refresh token' })
  async logout(
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ) {
    const token = res.req.cookies?.refresh_token as string | undefined
    if (token) await this.authService.logout(user.id, token)
    res.clearCookie('refresh_token')
    return { data: null, message: 'Logged out', statusCode: 200 }
  }

  private setRefreshCookie(res: Response, token: string) {
    res.cookie('refresh_token', token, {
      httpOnly: true,
      secure: true,
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    })
  }
}
