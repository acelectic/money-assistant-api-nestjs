import { IsString, IsNotEmpty, IsNumber, IsPositive, IsEnum, IsDateString, IsOptional } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { TransactionType, ForecastFrequency } from '@prisma/client'

export class CreateForecastItemDto {
  @ApiProperty({ example: 'ค่าเช่า' })
  @IsString()
  @IsNotEmpty()
  name: string

  @ApiProperty({ example: 8000 })
  @IsNumber()
  @IsPositive()
  amount: number

  @ApiProperty({ enum: TransactionType, example: TransactionType.EXPENSE })
  @IsEnum(TransactionType)
  type: TransactionType

  @ApiProperty({ enum: ForecastFrequency, example: ForecastFrequency.MONTHLY })
  @IsEnum(ForecastFrequency)
  frequency: ForecastFrequency

  @ApiProperty({ example: '2026-01-01' })
  @IsDateString()
  startDate: string

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @IsDateString()
  endDate?: string
}
