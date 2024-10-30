import { Module } from '@nestjs/common'
import { AuthController } from './auth.controller'
import { AuthService } from './auth.service'
import { UsersModule } from '../users/users.module'
import { JwtModule } from '@nestjs/jwt'
import useJwtConfig from '@/config/jwt.config'
import { QueryRunnerAlreadyReleasedError } from 'typeorm'

const jwtConfig = useJwtConfig()

@Module({
  imports: [
    QueryRunnerAlreadyReleasedError,
    UsersModule,
    JwtModule.register({
      global: true,
      secret: jwtConfig.secret,
      signOptions: { expiresIn: jwtConfig.expiresIn },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
