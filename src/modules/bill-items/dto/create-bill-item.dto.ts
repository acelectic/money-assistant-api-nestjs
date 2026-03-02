import { IsString, IsNotEmpty, IsNumber, IsPositive, IsArray, IsUUID } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class CreateBillItemDto {
  @ApiProperty({ example: 'ข้าวผัด' })
  @IsString()
  @IsNotEmpty()
  name: string

  @ApiProperty({ example: 150 })
  @IsNumber()
  @IsPositive()
  amount: number

  @ApiProperty({ example: 'uuid-of-payer' })
  @IsString()
  @IsNotEmpty()
  payerId: string

  @ApiProperty({ example: ['uuid-1', 'uuid-2'] })
  @IsArray()
  @IsUUID(undefined, { each: true })
  splitterIds: string[]
}
