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
import { Role, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PrismaService } from '../prisma.service';

@UseGuards(JwtAuthGuard)
@Controller('admin')
export class AdminController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('overview')
  async getOverview() {
    const [users, doctors, facilities, specialties, locations, auditLogs] =
      await Promise.all([
        this.prisma.user.findMany({
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            healthId: true,
            status: true,
            location: true,
            phone: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.doctorProfile.findMany({
          orderBy: { name: 'asc' },
        }),
        this.prisma.facility.findMany({
          orderBy: { name: 'asc' },
        }),
        this.prisma.specialtyCategory.findMany({
          orderBy: { name: 'asc' },
        }),
        this.prisma.locationArea.findMany({
          orderBy: { area: 'asc' },
        }),
        this.prisma.auditLog.findMany({
          orderBy: { createdAt: 'desc' },
          take: 60,
        }),
      ]);

    const pendingVerifications =
      doctors.filter((d) => !d.verified).length +
      facilities.filter((f) => !f.verified).length;

    return {
      stats: {
        usersCount: users.length,
        doctorsCount: doctors.length,
        facilitiesCount: facilities.length,
        pendingVerifications,
      },
      users,
      doctors,
      facilities,
      specialties,
      locations,
      auditLogs,
    };
  }

  // ---- DOCTORS CRUD ----
  @Post('doctors')
  async createDoctor(
    @Req() req: any,
    @Body()
    body: {
      name: string;
      specialty: string;
      qualification?: string;
      experience?: string;
      hospital: string;
      chamberAddress?: string;
      hours?: string;
      phone?: string;
      lat?: number;
      lng?: number;
    },
  ) {
    if (!body?.name?.trim() || !body?.specialty?.trim() || !body?.hospital?.trim()) {
      throw new BadRequestException('name, specialty, and hospital are required');
    }

    const doctor = await this.prisma.doctorProfile.create({
      data: {
        name: body.name.trim(),
        specialty: body.specialty.trim(),
        qualification: body.qualification?.trim() || 'MBBS, FCPS',
        experience: body.experience?.trim() || '8 years',
        hospital: body.hospital.trim(),
        chamberAddress: body.chamberAddress?.trim() || 'Dhanmondi, Dhaka',
        hours: body.hours?.trim() || '4:00 PM – 9:00 PM',
        phone: body.phone?.trim() || '+880 1711-000000',
        lat: Number(body.lat) || 23.7461,
        lng: Number(body.lng) || 90.3742,
        verified: false,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'ADD_DOCTOR',
        target: `${doctor.name} (${doctor.hospital})`,
      },
    });

    return { doctor };
  }

  @Patch('doctors/:id')
  async updateDoctor(
    @Req() req: any,
    @Param('id') id: string,
    @Body()
    body: Partial<{
      name: string;
      specialty: string;
      qualification: string;
      experience: string;
      hospital: string;
      chamberAddress: string;
      hours: string;
      phone: string;
      lat: number;
      lng: number;
    }>,
  ) {
    const existing = await this.prisma.doctorProfile.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Doctor profile not found');

    const doctor = await this.prisma.doctorProfile.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name.trim() }),
        ...(body.specialty !== undefined && { specialty: body.specialty.trim() }),
        ...(body.qualification !== undefined && { qualification: body.qualification.trim() }),
        ...(body.experience !== undefined && { experience: body.experience.trim() }),
        ...(body.hospital !== undefined && { hospital: body.hospital.trim() }),
        ...(body.chamberAddress !== undefined && { chamberAddress: body.chamberAddress.trim() }),
        ...(body.hours !== undefined && { hours: body.hours.trim() }),
        ...(body.phone !== undefined && { phone: body.phone.trim() }),
        ...(body.lat !== undefined && { lat: Number(body.lat) }),
        ...(body.lng !== undefined && { lng: Number(body.lng) }),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'EDIT_DOCTOR',
        target: `${doctor.name} (${doctor.hospital})`,
      },
    });

    return { doctor };
  }

  @Delete('doctors/:id')
  async deleteDoctor(@Req() req: any, @Param('id') id: string) {
    const existing = await this.prisma.doctorProfile.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Doctor profile not found');

    await this.prisma.doctorProfile.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'REMOVE_DOCTOR',
        target: `${existing.name} (${existing.hospital})`,
      },
    });

    return { ok: true };
  }

  @Patch('doctors/:id/verify')
  async verifyDoctor(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body?: { verified?: boolean },
  ) {
    const existing = await this.prisma.doctorProfile.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Doctor profile not found');

    const verified =
      body?.verified !== undefined ? Boolean(body.verified) : !existing.verified;

    const doctor = await this.prisma.doctorProfile.update({
      where: { id },
      data: { verified },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: verified ? 'VERIFY_DOCTOR' : 'UNVERIFY_DOCTOR',
        target: `${doctor.name} (${doctor.hospital})`,
      },
    });

    return { doctor };
  }

  @Patch('doctors/:id/suspend')
  async suspendDoctor(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body?: { suspended?: boolean },
  ) {
    const existing = await this.prisma.doctorProfile.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Doctor profile not found');

    const suspended =
      body?.suspended !== undefined ? Boolean(body.suspended) : !existing.suspended;

    const doctor = await this.prisma.doctorProfile.update({
      where: { id },
      data: { suspended },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: suspended ? 'SUSPEND_DOCTOR' : 'UNSUSPEND_DOCTOR',
        target: `${doctor.name} (${doctor.hospital})`,
      },
    });

    return { doctor };
  }

  // ---- FACILITIES (PHARMACY / LAB / HOSPITAL) CRUD ----
  @Post('facilities')
  async createFacility(
    @Req() req: any,
    @Body()
    body: {
      name: string;
      type: string;
      address: string;
      hours?: string;
      phone?: string;
      lat?: number;
      lng?: number;
    },
  ) {
    if (!body?.name?.trim() || !body?.type?.trim() || !body?.address?.trim()) {
      throw new BadRequestException('name, type, and address are required');
    }

    const facility = await this.prisma.facility.create({
      data: {
        name: body.name.trim(),
        type: body.type.trim(),
        address: body.address.trim(),
        hours: body.hours?.trim() || '8:00 AM – 11:00 PM',
        phone: body.phone?.trim() || '+880 1911-000000',
        lat: Number(body.lat) || 23.7461,
        lng: Number(body.lng) || 90.3742,
        verified: false,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'ADD_FACILITY',
        target: `${facility.name} (${facility.type})`,
      },
    });

    return { facility };
  }

  @Patch('facilities/:id')
  async updateFacility(
    @Req() req: any,
    @Param('id') id: string,
    @Body()
    body: Partial<{
      name: string;
      type: string;
      address: string;
      hours: string;
      phone: string;
      lat: number;
      lng: number;
    }>,
  ) {
    const existing = await this.prisma.facility.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Facility not found');

    const facility = await this.prisma.facility.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name.trim() }),
        ...(body.type !== undefined && { type: body.type.trim() }),
        ...(body.address !== undefined && { address: body.address.trim() }),
        ...(body.hours !== undefined && { hours: body.hours.trim() }),
        ...(body.phone !== undefined && { phone: body.phone.trim() }),
        ...(body.lat !== undefined && { lat: Number(body.lat) }),
        ...(body.lng !== undefined && { lng: Number(body.lng) }),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'EDIT_FACILITY',
        target: `${facility.name} (${facility.type})`,
      },
    });

    return { facility };
  }

  @Patch('facilities/:id/verify')
  async verifyFacility(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body?: { verified?: boolean },
  ) {
    const existing = await this.prisma.facility.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Facility not found');

    const verified =
      body?.verified !== undefined ? Boolean(body.verified) : !existing.verified;

    const facility = await this.prisma.facility.update({
      where: { id },
      data: { verified },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: verified ? 'VERIFY_FACILITY' : 'UNVERIFY_FACILITY',
        target: `${facility.name} (${facility.type})`,
      },
    });

    return { facility };
  }

  @Patch('facilities/:id/suspend')
  async suspendFacility(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body?: { suspended?: boolean },
  ) {
    const existing = await this.prisma.facility.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Facility not found');

    const suspended =
      body?.suspended !== undefined ? Boolean(body.suspended) : !existing.suspended;

    const facility = await this.prisma.facility.update({
      where: { id },
      data: { suspended },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: suspended ? 'SUSPEND_FACILITY' : 'UNSUSPEND_FACILITY',
        target: `${facility.name} (${facility.type})`,
      },
    });

    return { facility };
  }

  @Delete('facilities/:id')
  async deleteFacility(@Req() req: any, @Param('id') id: string) {
    const existing = await this.prisma.facility.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Facility not found');

    await this.prisma.facility.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'REMOVE_FACILITY',
        target: `${existing.name} (${existing.type})`,
      },
    });

    return { ok: true };
  }

  // ---- SPECIALIST CATEGORIES CRUD ----
  @Post('specialties')
  async createSpecialty(
    @Req() req: any,
    @Body() body: { name: string; description?: string },
  ) {
    if (!body?.name?.trim()) {
      throw new BadRequestException('Specialty name is required');
    }
    const specialty = await this.prisma.specialtyCategory.create({
      data: {
        name: body.name.trim(),
        description: body.description?.trim() || 'Verified medical specialty',
      },
    });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'ADD_SPECIALTY',
        target: specialty.name,
      },
    });
    return { specialty };
  }

  @Patch('specialties/:id')
  async updateSpecialty(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { name?: string; description?: string },
  ) {
    const existing = await this.prisma.specialtyCategory.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Specialty not found');
    const specialty = await this.prisma.specialtyCategory.update({
      where: { id },
      data: {
        ...(body.name !== undefined && { name: body.name.trim() }),
        ...(body.description !== undefined && { description: body.description.trim() }),
      },
    });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'EDIT_SPECIALTY',
        target: specialty.name,
      },
    });
    return { specialty };
  }

  @Delete('specialties/:id')
  async deleteSpecialty(@Req() req: any, @Param('id') id: string) {
    const existing = await this.prisma.specialtyCategory.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Specialty not found');
    await this.prisma.specialtyCategory.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'REMOVE_SPECIALTY',
        target: existing.name,
      },
    });
    return { ok: true };
  }

  // ---- LOCATION AREAS CRUD ----
  @Post('locations')
  async createLocation(
    @Req() req: any,
    @Body()
    body: { city: string; district: string; area: string; lat?: number; lng?: number },
  ) {
    if (!body?.city?.trim() || !body?.area?.trim()) {
      throw new BadRequestException('city and area are required');
    }
    const location = await this.prisma.locationArea.create({
      data: {
        city: body.city.trim(),
        district: body.district?.trim() || body.city.trim(),
        area: body.area.trim(),
        lat: Number(body.lat) || 23.7461,
        lng: Number(body.lng) || 90.3742,
      },
    });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'ADD_LOCATION',
        target: `${location.area}, ${location.city}`,
      },
    });
    return { location };
  }

  @Delete('locations/:id')
  async deleteLocation(@Req() req: any, @Param('id') id: string) {
    const existing = await this.prisma.locationArea.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Location not found');
    await this.prisma.locationArea.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'REMOVE_LOCATION',
        target: `${existing.area}, ${existing.city}`,
      },
    });
    return { ok: true };
  }

  // ---- USERS & HEALTH IDS CRUD ----
  @Post('users')
  async createUser(
    @Req() req: any,
    @Body()
    body: {
      name: string;
      email: string;
      password?: string;
      role: Role;
      location?: string;
      phone?: string;
    },
  ) {
    if (!body?.name?.trim() || !body?.email?.trim()) {
      throw new BadRequestException('name and email are required');
    }
    const normalizedEmail = body.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing) {
      throw new BadRequestException('Email is already registered');
    }

    const role = Object.values(Role).includes(body.role) ? body.role : Role.PATIENT;
    const passwordHash = await bcrypt.hash(body.password || 'Password123!', 10);
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const healthId =
      role === Role.PATIENT
        ? `SA-${randomCode}-${Math.floor(1000 + Math.random() * 9000)}`
        : `SA-${role.slice(0, 3)}-${randomCode}`;

    const user = await this.prisma.user.create({
      data: {
        name: body.name.trim(),
        email: normalizedEmail,
        passwordHash,
        role,
        healthId,
        location: body.location?.trim() || 'Dhaka',
        phone: body.phone?.trim() || '+880 1700-000000',
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        healthId: true,
        status: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'CREATE_USER',
        target: `${user.email} (${user.role})`,
      },
    });

    return { user };
  }

  @Patch('users/:id/status')
  async updateUserStatus(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: { status: UserStatus },
  ) {
    const validStatuses: UserStatus[] = [UserStatus.ACTIVE, UserStatus.SUSPENDED];
    if (!body?.status || !validStatuses.includes(body.status)) {
      throw new BadRequestException('Valid status (ACTIVE | SUSPENDED) is required');
    }

    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('User not found');

    const user = await this.prisma.user.update({
      where: { id },
      data: { status: body.status },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        healthId: true,
        status: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'UPDATE_USER_STATUS',
        target: `${user.email} -> ${user.status}`,
      },
    });

    return { user };
  }

  @Delete('users/:id')
  async deleteUser(@Req() req: any, @Param('id') id: string) {
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('User not found');
    if (existing.email === req.user.email) {
      throw new BadRequestException('Cannot delete your own active admin account');
    }

    await this.prisma.user.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        actorEmail: req.user.email,
        actorRole: req.user.role,
        action: 'REMOVE_USER',
        target: `${existing.email} (${existing.role})`,
      },
    });

    return { ok: true };
  }
}
