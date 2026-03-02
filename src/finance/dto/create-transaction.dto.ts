import { IsString, IsNotEmpty, IsNumber, IsPositive, IsEnum, IsOptional, IsDateString } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { TransactionType } from '@prisma/client'

export class CreateTransactionDto {
  @ApiProperty({ enum: TransactionType, example: TransactionType.EXPENSE })
  @IsEnum(TransactionType)
  type: TransactionType

  @ApiProperty({ example: 350 })
  @IsNumber()
  @IsPositive()
  amount: number

  @ApiProperty({ example: 'อาหาร' })
  @IsString()
  @IsNotEmpty()
  category: string

  @ApiPropertyOptional({ example: 'ข้าวผัดกระเพรา' })
  @IsOptional()
  @IsString()
  note?: string

  @ApiProperty({ example: '2026-03-01' })
  @IsDateString()
  date: string
}
