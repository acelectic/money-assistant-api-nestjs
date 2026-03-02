import { IsString, IsOptional, IsNumber, IsPositive, IsArray, IsUUID } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'

export class UpdateBillItemDto {
  @ApiPropertyOptional({ example: 'ก๋วยเตี๋ยว' })
  @IsOptional()
  @IsString()
  name?: string

  @ApiPropertyOptional({ example: 200 })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  amount?: number

  @ApiPropertyOptional({ example: 'uuid-of-payer' })
  @IsOptional()
  @IsString()
  payerId?: string

  @ApiPropertyOptional({ example: ['uuid-1', 'uuid-2', 'uuid-3'] })
  @IsOptional()
  @IsArray()
  @IsUUID(undefined, { each: true })
  splitterIds?: string[]
}
