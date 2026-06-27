import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Response } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { RESPONSE_MESSAGE_KEY } from '../decorators/response-message.decorator';

export interface ApiResponse<T> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  meta?: unknown;
}

interface PaginatedPayload<T> {
  data: T;
  meta: unknown;
}

const isPaginated = <T>(value: unknown): value is PaginatedPayload<T> =>
  typeof value === 'object' &&
  value !== null &&
  'data' in value &&
  'meta' in value;

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse<Response>();

    const customMessage =
      this.reflector.get<string>(RESPONSE_MESSAGE_KEY, context.getHandler()) ??
      'Request successful';

    return next.handle().pipe(
      map((payload: T): ApiResponse<T> => {
        if (isPaginated<T>(payload)) {
          return {
            success: true,
            statusCode: response.statusCode,
            message: customMessage,
            data: payload.data,
            meta: payload.meta,
          };
        }
        return {
          success: true,
          statusCode: response.statusCode,
          message: customMessage,
          data: payload,
        };
      }),
    );
  }
}
