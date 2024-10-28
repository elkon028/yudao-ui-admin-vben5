import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common'
import { Observable } from 'rxjs'
import { map } from 'rxjs/operators'

interface ResponseType<T> {
  code: number
  message: string
  data: T
}

@Injectable()
export class SFUResponseInterceptor<T> implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<ResponseType<T>> {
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
