import { Injectable } from '@nestjs/common';
import config from './config';

@Injectable()
export class AppService {
  getHello(): { message: string; port: number | string } {
    return {
      message: 'Fast nest js server',
      port: config.port,
    };
  }
}
