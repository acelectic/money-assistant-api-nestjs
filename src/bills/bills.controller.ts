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
import { BillsService } from './bills.service'
import type { CreateBillDto, UpdateBillDto } from './bills.service'

@Controller('bills')
@UseGuards(JwtAuthGuard)
export class BillsController {
  constructor(private billsService: BillsService) {}

  @Get()
  async findAll(@CurrentUser() user: User) {
    const data = await this.billsService.findAll(user.id)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Post()
  async create(@CurrentUser() user: User, @Body() dto: CreateBillDto) {
    const data = await this.billsService.create(user.id, dto)
    return { data, message: 'Created', statusCode: 201 }
  }

  @Get(':id')
  async findOne(@CurrentUser() user: User, @Param('id') id: string) {
    const data = await this.billsService.findOne(id, user.id)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateBillDto,
  ) {
    const data = await this.billsService.update(id, user.id, dto)
    return { data, message: 'Updated', statusCode: 200 }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@CurrentUser() user: User, @Param('id') id: string) {
    await this.billsService.remove(id, user.id)
    return { data: null, message: 'Deleted', statusCode: 200 }
  }

  @Post(':id/members')
  async addMember(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() body: { userId: string },
  ) {
    const data = await this.billsService.addMember(id, user.id, body.userId)
    return { data, message: 'Member added', statusCode: 201 }
  }

  @Delete(':id/members/:userId')
  @HttpCode(HttpStatus.OK)
  async removeMember(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Param('userId') targetUserId: string,
  ) {
    await this.billsService.removeMember(id, user.id, targetUserId)
    return { data: null, message: 'Member removed', statusCode: 200 }
  }
}
