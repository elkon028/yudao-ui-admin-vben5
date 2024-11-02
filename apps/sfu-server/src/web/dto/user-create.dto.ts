import { IsNotEmpty, IsString, Length } from 'class-validator'
import { ApiProperty } from '@nestjs/swagger'

export class UserCreateDto {
  @IsString()
  @IsNotEmpty({ message: '用户名' })
  @Length(5, 20, { message: '用户名长度必须在5到20个字符之间' })
  @ApiProperty({
    type: String,
    description: '用户名',
    required: true,
  })
  username: string

  @IsString()
  @IsNotEmpty({ message: '密码' })
  @Length(5, 20, { message: '密码长度必须在5到20个字符之间' })
  @ApiProperty({
    type: String,
    description: '密码',
    required: true,
  })
  password: string
}
