import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, UseGuards, HttpCode, HttpStatus,
} from '@nestjs/common'
import { ApiTags, ApiBearerAuth, ApiOkResponse, ApiCreatedResponse } from '@nestjs/swagger'
import type { User } from '@prisma/client'
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard'
import { CurrentUser } from '../common/decorators/current-user.decorator'
import { BillsService } from './bills.service'
import { CreateBillDto } from './dto/create-bill.dto'
import { UpdateBillDto } from './dto/update-bill.dto'
import { AddMemberDto } from './dto/add-member.dto'

@ApiTags('bills')
@ApiBearerAuth()
@Controller('bills')
@UseGuards(JwtAuthGuard)
export class BillsController {
  constructor(private billsService: BillsService) {}

  @Get()
  @ApiOkResponse({ description: 'List of bills' })
  async findAll(@CurrentUser() user: User) {
    const data = await this.billsService.findAll(user.id)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Post()
  @ApiCreatedResponse({ description: 'Bill created' })
  async create(@CurrentUser() user: User, @Body() dto: CreateBillDto) {
    const data = await this.billsService.create(user.id, dto)
    return { data, message: 'Created', statusCode: 201 }
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Bill detail' })
  async findOne(@CurrentUser() user: User, @Param('id') id: string) {
    const data = await this.billsService.findOne(id, user.id)
    return { data, message: 'OK', statusCode: 200 }
  }

  @Patch(':id')
  @ApiOkResponse({ description: 'Bill updated' })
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
  @ApiOkResponse({ description: 'Bill deleted' })
  async remove(@CurrentUser() user: User, @Param('id') id: string) {
    await this.billsService.remove(id, user.id)
    return { data: null, message: 'Deleted', statusCode: 200 }
  }

  @Post(':id/members')
  @ApiCreatedResponse({ description: 'Member added' })
  async addMember(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: AddMemberDto,
  ) {
    const data = await this.billsService.addMember(id, user.id, dto.userId)
    return { data, message: 'Member added', statusCode: 201 }
  }

  @Delete(':id/members/:userId')
  @HttpCode(HttpStatus.OK)
  @ApiOkResponse({ description: 'Member removed' })
  async removeMember(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Param('userId') targetUserId: string,
  ) {
    await this.billsService.removeMember(id, user.id, targetUserId)
    return { data: null, message: 'Member removed', statusCode: 200 }
  }
}
