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
  Req,
  UseGuards,
} from '@nestjs/common';
import { InquiryStatus } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma.service';

@UseGuards(JwtAuthGuard)
@Controller('pharmacy')
export class PharmacyController {
  constructor(private readonly prisma: PrismaService) {}

  // ---- MEDICINE INQUIRIES CRUD ----
  @Get('inquiries')
  async getInquiries() {
    const inquiries = await this.prisma.medicineInquiry.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return { inquiries };
  }

  @Post('inquiries')
  async createInquiry(
    @Req() req: any,
    @Body()
    body: {
      patientName: string;
      medicineName: string;
      pharmacyName?: string;
    },
  ) {
    if (!body?.patientName?.trim() || !body?.medicineName?.trim()) {
      throw new BadRequestException('patientName and medicineName are required');
    }

    const inquiry = await this.prisma.medicineInquiry.create({
      data: {
        patientName: body.patientName.trim(),
        medicineName: body.medicineName.trim(),
        pharmacyName: body.pharmacyName?.trim() || 'Pulse Care Pharmacy',
        status: InquiryStatus.PENDING,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'ADD_MEDICINE_INQUIRY',
        target: `${inquiry.medicineName} (${inquiry.patientName})`,
      },
    });

    return { inquiry };
  }

  @Patch('inquiries/:id')
  async updateInquiry(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { status: InquiryStatus },
  ) {
    const validStatuses: InquiryStatus[] = [
      InquiryStatus.PENDING,
      InquiryStatus.IN_STOCK,
      InquiryStatus.OUT_OF_STOCK,
    ];
    if (!body.status || !validStatuses.includes(body.status)) {
      throw new BadRequestException('Valid status (PENDING | IN_STOCK | OUT_OF_STOCK) is required');
    }

    const existing = await this.prisma.medicineInquiry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Medicine inquiry not found');

    const inquiry = await this.prisma.medicineInquiry.update({
      where: { id },
      data: { status: body.status },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'UPDATE_MEDICINE_INQUIRY',
        target: `${inquiry.medicineName} -> ${inquiry.status}`,
      },
    });

    return { inquiry };
  }

  @Delete('inquiries/:id')
  async deleteInquiry(@Req() req: any, @Param('id') id: string) {
    const existing = await this.prisma.medicineInquiry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Medicine inquiry not found');

    await this.prisma.medicineInquiry.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'REMOVE_MEDICINE_INQUIRY',
        target: `${existing.medicineName} (${existing.patientName})`,
      },
    });

    return { ok: true };
  }

  // ---- MEDICINE STOCK INVENTORY CRUD ----
  @Get('inventory')
  async getInventory() {
    const items = await this.prisma.medicineItem.findMany({
      orderBy: { name: 'asc' },
    });
    return { items };
  }

  @Post('inventory')
  async addInventoryItem(
    @Req() req: any,
    @Body()
    body: {
      name: string;
      category: string;
      stock: number;
      priceBdt?: number;
    },
  ) {
    if (!body?.name?.trim() || !body?.category?.trim()) {
      throw new BadRequestException('name and category are required');
    }
    const stockNum = Math.max(0, Number(body.stock) || 0);
    const status = stockNum === 0 ? 'Out of Stock' : stockNum <= 20 ? 'Low Stock' : 'In Stock';

    const item = await this.prisma.medicineItem.create({
      data: {
        name: body.name.trim(),
        category: body.category.trim(),
        stock: stockNum,
        priceBdt: Number(body.priceBdt) || 150,
        status,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'ADD_MEDICINE_STOCK',
        target: `${item.name} (${item.stock} units)`,
      },
    });

    return { item };
  }

  @Patch('inventory/:id')
  async updateInventoryItem(
    @Req() req: any,
    @Param('id') id: string,
    @Body()
    body: Partial<{
      name: string;
      category: string;
      stock: number;
      priceBdt: number;
    }>,
  ) {
    const existing = await this.prisma.medicineItem.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Medicine item not found');

    const stockNum =
      body.stock !== undefined ? Math.max(0, Number(body.stock)) : existing.stock;
    const status = stockNum === 0 ? 'Out of Stock' : stockNum <= 20 ? 'Low Stock' : 'In Stock';

    const item = await this.prisma.medicineItem.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name.trim() }),
        ...(body.category !== undefined && { category: body.category.trim() }),
        ...(body.priceBdt !== undefined && { priceBdt: Number(body.priceBdt) }),
        stock: stockNum,
        status,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'UPDATE_MEDICINE_STOCK',
        target: `${item.name} -> ${item.stock} units (${item.status})`,
      },
    });

    return { item };
  }

  @Delete('inventory/:id')
  async deleteInventoryItem(@Req() req: any, @Param('id') id: string) {
    const existing = await this.prisma.medicineItem.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Medicine item not found');

    await this.prisma.medicineItem.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'REMOVE_MEDICINE_STOCK',
        target: existing.name,
      },
    });

    return { ok: true };
  }

  // ---- DIAGNOSTIC LAB REPORTS CRUD ----
  @Get('reports')
  async getReports() {
    const reports = await this.prisma.organMetric.findMany({
      take: 25,
      orderBy: { recordedAt: 'desc' },
      include: {
        user: {
          select: { name: true, healthId: true },
        },
      },
    });
    return { reports };
  }

  @Post('upload-report')
  async uploadReport(
    @Req() req: any,
    @Body()
    body: {
      healthId: string;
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
    if (!body.healthId || !body.organId || !body.biomarker || !body.value || !body.unit) {
      throw new BadRequestException(
        'healthId, organId, biomarker, value, and unit are required',
      );
    }

    const patient = await this.prisma.user.findUnique({
      where: { healthId: body.healthId.trim() },
    });
    if (!patient) {
      throw new NotFoundException(`Patient with Health ID ${body.healthId} not found`);
    }

    const metric = await this.prisma.organMetric.create({
      data: {
        userId: patient.id,
        organId: body.organId,
        biomarker: body.biomarker,
        value: String(body.value),
        unit: body.unit,
        delta: body.delta ?? '0',
        trend: body.trend ?? 'stable',
        status: body.status ?? 'normal',
        note: body.note ?? `Verified lab upload by ${req.user.name}`,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'UPLOAD_BIOMARKER_REPORT',
        target: `${patient.healthId} (${body.biomarker}: ${body.value} ${body.unit})`,
      },
    });

    return { metric };
  }

  @Delete('reports/:id')
  async deleteReport(@Req() req: any, @Param('id') id: string) {
    const existing = await this.prisma.organMetric.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Lab report not found');

    await this.prisma.organMetric.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'REMOVE_BIOMARKER_REPORT',
        target: `${existing.biomarker} (${existing.value} ${existing.unit})`,
      },
    });

    return { ok: true };
  }
}
