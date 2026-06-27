import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import * as argon2 from 'argon2';
import config from '../../config';

interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  institutionId?: string | null;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private generateTokens(payload: JwtPayload) {
    const access_token = this.jwtService.sign(payload);

    const refresh_token = this.jwtService.sign(payload, {
      secret: config.jwtRefreshSecret,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      expiresIn: config.jwtRefreshExpiresIn as any,
    });
    return { access_token, refresh_token };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: { role: true },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('User account is disabled');
    }

    const isPasswordValid = await argon2.verify(user.password, dto.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role.name,
      institutionId: user.institutionId,
    };

    const tokens = this.generateTokens(payload);

    return {
      ...tokens,
      user: {
        id: user.id,
        email: user.email,
        role: user.role.name,
      },
    };
  }

  async refreshToken(dto: RefreshTokenDto) {
    try {
      const decoded: JwtPayload = this.jwtService.verify(dto.refreshToken, {
        secret: config.jwtRefreshSecret,
      });

      const user = await this.prisma.user.findUnique({
        where: { id: decoded.sub },
        include: { role: true },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      if (!user.isActive) {
        throw new UnauthorizedException('User account is disabled');
      }

      const payload = {
        sub: user.id,
        email: user.email,
        role: user.role.name,
        institutionId: user.institutionId,
      };

      return this.generateTokens(payload);
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }
}
