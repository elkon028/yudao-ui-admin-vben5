import { Body, Controller, Get, Post, Request, UseGuards } from '@nestjs/common'
import { FastifyRequest } from 'fastify'
import { AuthGuard } from './auth.guard'
import { AuthService } from './auth.service'
import { UsersService } from '@/web/users.service'
import { ApiBearerAuth, ApiBody, ApiOperation } from '@nestjs/swagger'
import { LoginDto } from './dto'

@Controller('auth')
export class AuthController {
  constructor(
    private usersService: UsersService,
    private authService: AuthService,
  ) {}

  @ApiBody({
    type: LoginDto,
    description: '登录参数',
  })
  @ApiOperation({ summary: '用户登录' })
  @Post('login')
  signIn(@Body() signInDto: LoginDto) {
    return this.authService.signIn(signInDto.username, signInDto.password)
  }

  @ApiBearerAuth()
  @Get('profile')
  @UseGuards(AuthGuard)
  async getProfile(@Request() request: FastifyRequest) {
    return this.usersService.findOne(request.user.id)
  }
}
