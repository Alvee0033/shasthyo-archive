import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AdminController } from './admin/admin.controller';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { DirectoryController } from './directory/directory.controller';
import { DoctorController } from './doctor/doctor.controller';
import { PatientController } from './patient/patient.controller';
import { PharmacyController } from './pharmacy/pharmacy.controller';
import { PrismaService } from './prisma.service';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'shasthyo-super-secret-jwt-key',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [
    AuthController,
    PatientController,
    DirectoryController,
    DoctorController,
    PharmacyController,
    AdminController,
  ],
  providers: [PrismaService, AuthService, JwtAuthGuard],
})
export class AppModule {}
