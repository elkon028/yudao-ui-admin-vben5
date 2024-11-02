import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common'
import { FastifyReply, FastifyRequest } from 'fastify'

const logger = new Logger('SFUExceptionFilter')

@Catch()
export class SFUExceptionFilter implements ExceptionFilter {
  catch(exception: Error | HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const request = ctx.getRequest<FastifyRequest>()
    const response = ctx.getResponse<FastifyReply>()

    logger.debug(exception)

    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR

    response.code(status).send({
      path: request.url,
      timestamp: Date.now(),
      code: 1,
      status,
      error: exception.name,
      message: exception.message || 'Internal Server Error',
    })
  }
}
