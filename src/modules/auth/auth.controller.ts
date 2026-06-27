import {
  Controller,
  Post,
  Body,
  Res,
  Req,
  Ip,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import type { Response, Request } from 'express';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ResponseMessage('Logged in successfully')
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) res: Response,
    @Ip() ip: string,
    @Headers('user-agent') userAgent: string,
  ) {
    const { access_token, refresh_token, user } =
        await this.authService.login(
        loginDto,
        { ip, userAgent },
      );

    res.cookie('refresh_token', refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    return { access_token, user };
  }

  @Post('refresh-token')
  @ResponseMessage('Token refreshed successfully')
  async refreshToken(@Req() req: Request) {
    const cookies = req.cookies as Record<string, string>;
    const refreshToken = cookies['refresh_token'];
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token missing in cookies');
    }

    const { access_token } = await this.authService.refreshToken({
      refreshToken,
    });

    return { access_token };
  }
}
