import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common'
import { WsResponse } from '@nestjs/websockets'
import { Observable } from 'rxjs'
import { map } from 'rxjs/operators'

@Injectable()
export class SFUResponseInterceptor<T> implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<ResultType<T>> {
    return next.handle().pipe(
      map(data => {
        return {
          code: 0,
          message: 'success',
          data,
        }
      }),
    )
  }
}

@Injectable()
export class SFUWsResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<WsResponse<any>> {
    const handlerName = context.getHandler().name

    return next.handle().pipe(
      map(data => {
        return {
          event: handlerName,
          data: {
            status: 'success',
            data,
          },
        }
      }),
    )
  }
}
