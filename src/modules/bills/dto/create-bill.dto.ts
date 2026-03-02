import { IsString, IsNotEmpty } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class CreateBillDto {
  @ApiProperty({ example: 'ข้าวเย็น 5 คน' })
  @IsString()
  @IsNotEmpty()
  name: string
}
