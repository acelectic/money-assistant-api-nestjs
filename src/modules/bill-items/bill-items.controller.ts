import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOkResponse, ApiCreatedResponse } from '@nestjs/swagger'
import type { User } from '@prisma/client'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { BillItemsService } from './bill-items.service'
import { CreateBillItemDto } from './dto/create-bill-item.dto'
import { UpdateBillItemDto } from './dto/update-bill-item.dto'

@ApiTags('bill-items')
@ApiBearerAuth()
@Controller('bills/:billId/items')
@UseGuards(JwtAuthGuard)
export class BillItemsController {
  constructor(private billItemsService: BillItemsService) {}

  @Get()
  @ApiOkResponse({ description: 'List bill items' })
  async findAll(@CurrentUser() user: User, @Param('billId') billId: string) {
    const data = await this.billItemsService.findAll(billId, user.id)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Post()
  @ApiCreatedResponse({ description: 'Bill item created' })
  async create(
    @CurrentUser() user: User,
    @Param('billId') billId: string,
    @Body() dto: CreateBillItemDto,
  ) {
    const data = await this.billItemsService.create(billId, user.id, dto)
    return { data, message: 'Created', statusCode: 201 }
  }

  @Patch(':itemId')
  @ApiOkResponse({ description: 'Bill item updated' })
  async update(
    @CurrentUser() user: User,
    @Param('billId') billId: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateBillItemDto,
  ) {
    const data = await this.billItemsService.update(billId, itemId, user.id, dto)
    return { data, message: 'Updated', statusCode: 200 }
  }

  @Delete(':itemId')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ description: 'Bill item deleted' })
  async remove(
    @CurrentUser() user: User,
    @Param('billId') billId: string,
    @Param('itemId') itemId: string,
  ) {
    await this.billItemsService.remove(billId, itemId, user.id)
    return { data: null, message: 'Deleted', statusCode: 200 }
  }
}
