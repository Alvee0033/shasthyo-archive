import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  private sanitizeUser<T extends { passwordHash?: string }>(user: T) {
    const { passwordHash: _, ...safeUser } = user;
    return safeUser;
  }

  private async generateUniqueHealthId(): Promise<string> {
    for (let i = 0; i < 10; i++) {
      const part1 = Math.floor(1000 + Math.random() * 9000);
      const part2 = Math.floor(1000 + Math.random() * 9000);
      const candidate = `SA-${part1}-${part2}`;
      const existing = await this.prisma.user.findUnique({
        where: { healthId: candidate },
      });
      if (!existing) return candidate;
    }
    return `SA-${Date.now().toString().slice(-8)}`;
  }

  async login(email: string, password: string) {
    if (!email || !password) {
      throw new BadRequestException('Email and password are required');
    }

    const user = await this.prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    if (user.status === 'SUSPENDED') {
      throw new UnauthorizedException('Account is suspended');
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: this.sanitizeUser(user),
    };
  }

  async register(body: {
    email: string;
    password: string;
    name: string;
    role?: Role;
    phone?: string;
    location?: string;
  }) {
    const email = body.email?.trim().toLowerCase();
    if (!email || !body.password || !body.name) {
      throw new BadRequestException('Name, email, and password are required');
    }

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const allowedRoles: Role[] = [Role.PATIENT, Role.DOCTOR, Role.PHARMACY];
    const role = body.role && allowedRoles.includes(body.role) ? body.role : Role.PATIENT;

    const passwordHash = await bcrypt.hash(body.password, 10);
    const healthId = await this.generateUniqueHealthId();

    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        name: body.name.trim(),
        role,
        healthId,
        phone: body.phone,
        location: body.location,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: user.email,
        actorRole: user.role,
        action: 'REGISTER_ACCOUNT',
        target: `${user.name} (${user.healthId})`,
      },
    });

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      accessToken,
      user: this.sanitizeUser(user),
    };
  }
}
