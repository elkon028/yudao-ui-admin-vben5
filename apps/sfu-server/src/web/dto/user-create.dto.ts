import { IsNotEmpty, IsString, Length } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class UserCreateDto {
  @ApiProperty({
    type: String,
    description: '用户名',
    required: true,
  })
  @IsNotEmpty({ message: '用户名' })
  @IsString()
  @Length(5, 20, { message: '用户名长度必须在5到20个字符之间' })
  username: string

  @ApiProperty({
    type: String,
    description: '密码',
    required: true,
  })
  @IsNotEmpty({ message: '密码' })
  @IsString()
  @Length(5, 20, { message: '密码长度必须在5到20个字符之间' })
  password: string
}
