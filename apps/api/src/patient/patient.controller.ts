import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma.service';

@UseGuards(JwtAuthGuard)
@Controller('patient')
export class PatientController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('overview')
  async getOverview(@Req() req: any) {
    const userId = req.user.id;
    const [metrics, testPlans] = await Promise.all([
      this.prisma.organMetric.findMany({
        where: { userId },
        orderBy: { recordedAt: 'desc' },
      }),
      this.prisma.testPlanItem.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      user: req.user,
      metrics,
      testPlans,
    };
  }

  @Patch('profile')
  async updateProfile(
    @Req() req: any,
    @Body()
    body: {
      name?: string;
      bloodType?: string;
      heightCm?: number;
      weightKg?: number;
      allergies?: string;
      chronicConditions?: string;
      medicalHistory?: string;
      emergencyContact?: string;
      location?: string;
      phone?: string;
      avatarUrl?: string | null;
    },
  ) {
    const updated = await this.prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...(body.name !== undefined && { name: body.name }),
        ...(body.bloodType !== undefined && { bloodType: body.bloodType }),
        ...(body.heightCm !== undefined && { heightCm: Number(body.heightCm) }),
        ...(body.weightKg !== undefined && { weightKg: Number(body.weightKg) }),
        ...(body.allergies !== undefined && { allergies: body.allergies }),
        ...(body.chronicConditions !== undefined && {
          chronicConditions: body.chronicConditions,
        }),
        ...(body.medicalHistory !== undefined && {
          medicalHistory: body.medicalHistory,
        }),
        ...(body.emergencyContact !== undefined && {
          emergencyContact: body.emergencyContact,
        }),
        ...(body.location !== undefined && { location: body.location }),
        ...(body.phone !== undefined && { phone: body.phone }),
        ...(body.avatarUrl !== undefined && { avatarUrl: body.avatarUrl }),
      },
    });
    const { passwordHash: _, ...safeUser } = updated;
    return { user: safeUser };
  }

  @Post('metrics')
  async createMetric(
    @Req() req: any,
    @Body()
    body: {
      organId: string;
      biomarker: string;
      value: string;
      unit: string;
      delta?: string;
      trend?: string;
      status?: string;
      note?: string;
    },
  ) {
    if (!body.organId || !body.biomarker || !body.value || !body.unit) {
      throw new BadRequestException(
        'organId, biomarker, value, and unit are required',
      );
    }

    const metric = await this.prisma.organMetric.create({
      data: {
        userId: req.user.id,
        organId: body.organId,
        biomarker: body.biomarker,
        value: String(body.value),
        unit: body.unit,
        delta: body.delta ?? '0',
        trend: body.trend ?? 'stable',
        status: body.status ?? 'optimal',
        note: body.note,
      },
    });

    return { metric };
  }

  @Post('test-plans')
  async createTestPlan(
    @Req() req: any,
    @Body()
    body: {
      title: string;
      category?: string;
      schedule?: string;
      progress?: number;
      status?: string;
      note?: string;
      organId?: string;
    },
  ) {
    if (!body.title) {
      throw new BadRequestException('title is required');
    }

    const testPlan = await this.prisma.testPlanItem.create({
      data: {
        userId: req.user.id,
        title: body.title,
        category: body.category ?? 'General',
        schedule: body.schedule ?? 'As scheduled',
        progress: body.progress ?? 0,
        status: body.status ?? 'scheduled',
        note: body.note,
        organId: body.organId,
      },
    });

    return { testPlan };
  }

  @Patch('test-plans/:id')
  async updateTestPlan(
    @Req() req: any,
    @Param('id') id: string,
    @Body()
    body: {
      title?: string;
      category?: string;
      schedule?: string;
      progress?: number;
      status?: string;
      note?: string;
      organId?: string;
    },
  ) {
    const existing = await this.prisma.testPlanItem.findFirst({
      where: { id, userId: req.user.id },
    });
    if (!existing) {
      throw new NotFoundException('Test plan item not found');
    }

    const testPlan = await this.prisma.testPlanItem.update({
      where: { id },
      data: {
        ...(body.title !== undefined && { title: body.title }),
        ...(body.category !== undefined && { category: body.category }),
        ...(body.schedule !== undefined && { schedule: body.schedule }),
        ...(body.progress !== undefined && { progress: Number(body.progress) }),
        ...(body.status !== undefined && { status: body.status }),
        ...(body.note !== undefined && { note: body.note }),
        ...(body.organId !== undefined && { organId: body.organId }),
      },
    });

    return { testPlan };
  }
}
