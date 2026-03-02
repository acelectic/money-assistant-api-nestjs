import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common'
import type { User } from '@prisma/client'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { ForecastService } from './forecast.service'
import type { CreateForecastItemDto, UpdateForecastItemDto } from './forecast.service'

@Controller('forecast')
@UseGuards(JwtAuthGuard)
export class ForecastController {
  constructor(private forecastService: ForecastService) {}

  @Get()
  async findAll(@CurrentUser() user: User) {
    const data = await this.forecastService.findAll(user.id)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Get('projection')
  async getProjection(@CurrentUser() user: User) {
    const data = await this.forecastService.getProjection(user.id)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Post()
  async create(@CurrentUser() user: User, @Body() dto: CreateForecastItemDto) {
    const data = await this.forecastService.create(user.id, dto)
    return { data, message: 'Created', statusCode: 201 }
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateForecastItemDto,
  ) {
    const data = await this.forecastService.update(id, user.id, dto)
    return { data, message: 'Updated', statusCode: 200 }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@CurrentUser() user: User, @Param('id') id: string) {
    await this.forecastService.remove(id, user.id)
    return { data: null, message: 'Deleted', statusCode: 200 }
  }
}
