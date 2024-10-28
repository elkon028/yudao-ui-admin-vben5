import { Injectable } from '@nestjs/common'
import { CreateApiDto } from './dto/create-api.dto'
import { UpdateApiDto } from './dto/update-api.dto'

@Injectable()
export class ApiService {
  create(_createApiDto: CreateApiDto) {
    return 'This action adds a new api'
  }

  findAll(params: CreateApiDto) {
    return params.name
  }

  findOne(id: number) {
    return `This action returns a #${id} api`
  }

  update(id: number, _updateApiDto: UpdateApiDto) {
    return `This action updates a #${id} api`
  }

  remove(id: number) {
    return `This action removes a #${id} api`
  }
}
