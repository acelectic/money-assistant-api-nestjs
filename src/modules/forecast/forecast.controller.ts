import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOkResponse, ApiCreatedResponse } from '@nestjs/swagger'
import type { User } from '@prisma/client'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { ForecastService } from './forecast.service'
import { CreateForecastItemDto } from './dto/create-forecast-item.dto'
import { UpdateForecastItemDto } from './dto/update-forecast-item.dto'

@ApiTags('forecast')
@ApiBearerAuth()
@Controller('forecast')
@UseGuards(JwtAuthGuard)
export class ForecastController {
  constructor(private forecastService: ForecastService) {}

  @Get()
  @ApiOkResponse({ description: 'List forecast items' })
  async findAll(@CurrentUser() user: User) {
    const data = await this.forecastService.findAll(user.id)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Get('projection')
  @ApiOkResponse({ description: '12-month projection' })
  async getProjection(@CurrentUser() user: User) {
    const data = await this.forecastService.getProjection(user.id)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Post()
  @ApiCreatedResponse({ description: 'Forecast item created' })
  async create(@CurrentUser() user: User, @Body() dto: CreateForecastItemDto) {
    const data = await this.forecastService.create(user.id, dto)
    return { data, message: 'Created', statusCode: 201 }
  }

  @Patch(':id')
  @ApiOkResponse({ description: 'Forecast item updated' })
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
  @ApiOkResponse({ description: 'Forecast item deleted' })
  async remove(@CurrentUser() user: User, @Param('id') id: string) {
    await this.forecastService.remove(id, user.id)
    return { data: null, message: 'Deleted', statusCode: 200 }
  }
}
