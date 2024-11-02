import { Body, Controller, Get, Param, Post } from '@nestjs/common'
import { UsersService } from './users.service'
import { ApiBody, ApiOperation, ApiParam } from '@nestjs/swagger'
import { UserCreateDto } from './dto'

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiBody({
    type: UserCreateDto,
    description: '创建用户参数',
  })
  @ApiOperation({ summary: '创建用户' })
  @Post('create')
  async create(@Body() userCreateDto: UserCreateDto) {
    return await this.usersService.create(userCreateDto)
  }

  @Get(':id')
  @ApiParam({ name: 'id', description: '用户ID' })
  async findOne(@Param() params) {
    return await this.usersService.findOne(params.id)
  }
}
