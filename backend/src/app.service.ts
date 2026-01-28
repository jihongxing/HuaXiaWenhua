import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: '华夏微观民俗文化传承平台 API',
      version: '1.0.0',
    };
  }
}
