import { IsString, IsOptional, IsNumber, IsPositive, IsEnum, IsDateString } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { TransactionType } from '@prisma/client'

export class UpdateTransactionDto {
  @ApiPropertyOptional({ enum: TransactionType })
  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType

  @ApiPropertyOptional({ example: 400 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  amount?: number

  @ApiPropertyOptional({ example: 'เดินทาง' })
  @IsOptional()
  @IsString()
  category?: string

  @ApiPropertyOptional({ example: 'BTS สยาม' })
  @IsOptional()
  @IsString()
  note?: string

  @ApiPropertyOptional({ example: '2026-03-02' })
  @IsOptional()
  @IsDateString()
  date?: string
}
