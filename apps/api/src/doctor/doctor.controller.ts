import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma.service';

@UseGuards(JwtAuthGuard)
@Controller('doctor')
export class DoctorController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('patients')
  async getPatients(@Query('healthId') healthId?: string) {
    const where: any = { role: Role.PATIENT };
    if (healthId) {
      where.healthId = { contains: healthId.trim(), mode: 'insensitive' };
    }

    const rawPatients = await this.prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        healthId: true,
        status: true,
        bloodType: true,
        heightCm: true,
        weightKg: true,
        allergies: true,
        chronicConditions: true,
        medicalHistory: true,
        emergencyContact: true,
        location: true,
        phone: true,
        createdAt: true,
        organMetrics: {
          orderBy: { recordedAt: 'desc' },
        },
        testPlanItems: {
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const patients = rawPatients.map((p) => ({
      ...p,
      metrics: p.organMetrics,
      testPlans: p.testPlanItems,
    }));

    return { patients };
  }

  @Post('patients/:healthId/metrics')
  async addPatientMetric(
    @Req() req: any,
    @Param('healthId') healthId: string,
    @Body()
    body: {
      organId: string;
      biomarker: string;
      value: string;
      unit: string;
      status?: string;
      note?: string;
    },
  ) {
    if (!body?.organId || !body?.biomarker?.trim() || !body?.value?.trim()) {
      throw new BadRequestException('organId, biomarker, and value are required');
    }

    const patient = await this.prisma.user.findUnique({
      where: { healthId: healthId.trim() },
    });
    if (!patient) {
      throw new NotFoundException(`Patient with Health ID ${healthId} not found`);
    }

    const metric = await this.prisma.organMetric.create({
      data: {
        userId: patient.id,
        organId: body.organId,
        biomarker: body.biomarker.trim(),
        value: body.value.trim(),
        unit: body.unit?.trim() || '',
        status: body.status || 'normal',
        note: body.note?.trim() || `Recorded by ${req.user.name}`,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'ADD_PATIENT_BIOMARKER',
        target: `${patient.healthId} (${metric.biomarker}: ${metric.value} ${metric.unit})`,
      },
    });

    return { metric };
  }

  @Delete('metrics/:id')
  async deleteMetric(@Req() req: any, @Param('id') id: string) {
    const existing = await this.prisma.organMetric.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Biomarker not found');

    await this.prisma.organMetric.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'REMOVE_PATIENT_BIOMARKER',
        target: `${existing.biomarker} (${existing.organId})`,
      },
    });

    return { ok: true };
  }

  @Post('order-test')
  async orderTest(
    @Req() req: any,
    @Body()
    body: {
      healthId: string;
      title: string;
      category?: string;
      schedule?: string;
      note?: string;
      organId?: string;
    },
  ) {
    if (!body.healthId || !body.title) {
      throw new BadRequestException('healthId and title are required');
    }

    const patient = await this.prisma.user.findUnique({
      where: { healthId: body.healthId.trim() },
    });

    if (!patient) {
      throw new NotFoundException(`Patient with Health ID ${body.healthId} not found`);
    }

    const testPlan = await this.prisma.testPlanItem.create({
      data: {
        userId: patient.id,
        title: body.title,
        category: body.category ?? 'Diagnostic',
        schedule: body.schedule ?? 'Ordered by Physician',
        progress: 10,
        status: 'Due soon',
        note: body.note ?? `Ordered by ${req.user.name}`,
        organId: body.organId,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'ORDER_TEST_PLAN',
        target: `${patient.healthId} (${body.title})`,
      },
    });

    return { testPlan };
  }

  @Patch('test-plans/:id')
  async updateTestPlan(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { status?: string; progress?: number; note?: string },
  ) {
    const existing = await this.prisma.testPlanItem.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Lab order / test plan not found');

    const testPlan = await this.prisma.testPlanItem.update({
      where: { id },
      data: {
        ...(body.status !== undefined && { status: body.status }),
        ...(body.progress !== undefined && { progress: Number(body.progress) }),
        ...(body.note !== undefined && { note: body.note }),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'UPDATE_TEST_PLAN',
        target: `${testPlan.title} -> ${testPlan.status}`,
      },
    });

    return { testPlan };
  }

  @Delete('test-plans/:id')
  async deleteTestPlan(@Req() req: any, @Param('id') id: string) {
    const existing = await this.prisma.testPlanItem.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Lab order / test plan not found');

    await this.prisma.testPlanItem.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'REMOVE_TEST_PLAN',
        target: existing.title,
      },
    });

    return { ok: true };
  }

  // ---- APPOINTMENTS CRUD (KANBAN & CALENDAR) ----
  @Get('appointments')
  async getAppointments() {
    const appointments = await this.prisma.appointment.findMany({
      orderBy: { createdAt: 'asc' },
    });
    return { appointments };
  }

  @Post('appointments')
  async createAppointment(
    @Req() req: any,
    @Body()
    body: {
      patient: string;
      healthId: string;
      time: string;
      hourSlot?: string;
      dayOffset?: number;
      type: string;
      vitals?: string;
    },
  ) {
    if (!body?.patient?.trim() || !body?.time?.trim() || !body?.type?.trim()) {
      throw new BadRequestException('patient, time, and type are required');
    }

    const appointment = await this.prisma.appointment.create({
      data: {
        patient: body.patient.trim(),
        healthId: body.healthId?.trim() || 'SA-8842-1904',
        time: body.time.trim(),
        hourSlot: body.hourSlot?.trim() || body.time.trim(),
        dayOffset: Number(body.dayOffset) || 0,
        type: body.type.trim(),
        vitals: body.vitals?.trim() || 'BP 120/80 · HR 72 bpm',
        stage: 'waiting',
        status: 'Waiting',
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'ADD_APPOINTMENT',
        target: `${appointment.patient} (${appointment.time})`,
      },
    });

    return { appointment };
  }

  @Patch('appointments/:id')
  async updateAppointment(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { stage?: string; status?: string; vitals?: string },
  ) {
    const existing = await this.prisma.appointment.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Appointment not found');

    const nextStage = body.stage ?? existing.stage;
    const nextStatus =
      body.status ??
      (nextStage === 'completed'
        ? 'Completed'
        : nextStage === 'in_progress'
          ? 'Confirmed'
          : 'Waiting');

    const appointment = await this.prisma.appointment.update({
      where: { id },
      data: {
        stage: nextStage,
        status: nextStatus,
        ...(body.vitals !== undefined && { vitals: body.vitals }),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'UPDATE_APPOINTMENT_STAGE',
        target: `${appointment.patient} -> ${appointment.stage}`,
      },
    });

    return { appointment };
  }

  @Delete('appointments/:id')
  async deleteAppointment(@Req() req: any, @Param('id') id: string) {
    const existing = await this.prisma.appointment.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Appointment not found');

    await this.prisma.appointment.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'REMOVE_APPOINTMENT',
        target: `${existing.patient} (${existing.time})`,
      },
    });

    return { ok: true };
  }
}
