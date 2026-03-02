import { IsString, IsOptional, IsNumber, IsPositive, IsEnum, IsDateString } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { TransactionType, ForecastFrequency } from '@prisma/client'

export class UpdateForecastItemDto {
  @ApiPropertyOptional({ example: 'ค่าผ่อนรถ' })
  @IsOptional()
  @IsString()
  name?: string

  @ApiPropertyOptional({ example: 5000 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  amount?: number

  @ApiPropertyOptional({ enum: TransactionType })
  @IsOptional()
  @IsEnum(TransactionType)
  type?: TransactionType

  @ApiPropertyOptional({ enum: ForecastFrequency })
  @IsOptional()
  @IsEnum(ForecastFrequency)
  frequency?: ForecastFrequency

  @ApiPropertyOptional({ example: '2026-01-01' })
  @IsOptional()
  @IsDateString()
  startDate?: string

  @ApiPropertyOptional({ example: '2026-12-31', nullable: true })
  @IsOptional()
  @IsDateString()
  endDate?: string | null
}
