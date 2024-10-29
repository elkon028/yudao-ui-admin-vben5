import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common'
import { isObject } from 'class-validator'
// pnpm add fastify
import { FastifyReply, FastifyRequest } from 'fastify'

const logger = new Logger('SFUExceptionFilter')

@Catch(HttpException)
export class SFUHttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const request = ctx.getRequest<FastifyRequest>()
    const response = ctx.getResponse<FastifyReply>()

    const status = exception.getStatus()
    const errorResponse = exception.getResponse()

    logger.error(errorResponse)

    response.code(status).send({
      path: request.url,
      time: Date.now(),
      code: 1,
      status,
      error: exception,
      message: isObject(errorResponse) && 'message' in errorResponse ? errorResponse.message : exception.message,
    })
  }
}
