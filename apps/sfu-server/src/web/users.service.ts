import { Injectable } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { User } from './entities'
import { UserCreateDto } from './dto'

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(userCreateDto: UserCreateDto): Promise<null | User> {
    const user = this.usersRepository.create(userCreateDto)
    await this.usersRepository.insert(user)
    return user
  }

  async findOne(id: number): Promise<null | User> {
    return await this.usersRepository.findOne({ where: { id } })
  }

  async findByUsername(username: string): Promise<null | User> {
    return await this.usersRepository.findOne({ where: { username } })
  }
}
