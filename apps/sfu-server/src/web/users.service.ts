import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { instanceToPlain } from 'class-transformer'
import { User } from '@/common/entities'
import { UserCreateDto } from './dto'
import * as utils from '@/utils'

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(userCreateDto: UserCreateDto): Promise<null | User> {
    const salt = utils.genRandomString(10)
    userCreateDto.password = utils.encrypt(userCreateDto.password, salt)
    const user = this.usersRepository.create(userCreateDto)
    user.salt = salt
    await this.usersRepository.insert(user)
    return instanceToPlain(user) as User
  }

  async findOne(id: number, exposeAll: boolean = false): Promise<null | User> {
    const user = await this.usersRepository.findOne({ where: { id } })
    return exposeAll ? user : (instanceToPlain(user) as User)
  }

  async findByUsername(username: string, exposeAll: boolean = false): Promise<null | User> {
    const user = await this.usersRepository.findOne({ where: { username } })
    return exposeAll ? user : (instanceToPlain(user) as User)
  }
}
