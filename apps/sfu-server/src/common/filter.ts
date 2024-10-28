import { ArgumentsHost, Catch, ExceptionFilter, HttpException, Logger } from '@nestjs/common'
import { isObject } from 'class-validator'
import { Request, Response } from 'express'

const logger = new Logger('SFUHttpExceptionFilter')

@Catch(HttpException)
export class SFUErrorFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp()
    const request = ctx.getRequest<Request>()
    const response = ctx.getResponse<Response>()

    const status = exception.getStatus()
    const errorResponse = exception.getResponse()

    logger.error(errorResponse)

    response.status(status).json({
      path: request.url,
      time: Date.now(),
      code: 1,
      status,
      error: exception,
      message: isObject(errorResponse) && 'message' in errorResponse ? errorResponse.message : exception.message,
    })
  }
}
