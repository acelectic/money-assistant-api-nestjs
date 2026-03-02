import { IsString, IsOptional, IsEnum } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { BillStatus } from '@prisma/client'

export class UpdateBillDto {
  @ApiPropertyOptional({ example: 'ข้าวกลาง' })
  @IsOptional()
  @IsString()
  name?: string

  @ApiPropertyOptional({ enum: BillStatus, example: BillStatus.CLOSED })
  @IsOptional()
  @IsEnum(BillStatus)
  status?: BillStatus
}
