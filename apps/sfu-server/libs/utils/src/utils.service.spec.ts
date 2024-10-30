import { Test, TestingModule } from '@nestjs/testing'
import { UtilsService } from './utils.service'

describe('utilsService', () => {
  let service: UtilsService

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UtilsService],
    }).compile()

    service = module.get<UtilsService>(UtilsService)
  })

  it('should be defined', () => {
    expect(service).toBeDefined()
  })

  it('should generate correct MD5 hash', () => {
    const input = '123456'
    const expectedHash = 'e10adc3949ba59abbe56e057f20f883e'
    const actualHash = service.MD5(input)

    console.log({ input, expectedHash, actualHash })

    expect(actualHash).toBe(expectedHash)
  })
})
