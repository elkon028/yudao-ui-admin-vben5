import { IsNotEmpty, IsNumber, IsString, Length } from 'class-validator'

export class CreateApiDto {
  @IsNotEmpty({ message: '名称不能为空' })
  @IsString()
  @Length(5, 20, { message: '名称长度必须在5到20个字符之间' })
  name: string

  @IsNotEmpty({ message: '年龄不能为空' })
  @IsNumber()
  age: number
}
