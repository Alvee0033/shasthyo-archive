import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Controller('directory')
export class DirectoryController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async getDirectory() {
    const [doctors, facilities] = await Promise.all([
      this.prisma.doctorProfile.findMany({
        where: { suspended: false },
        orderBy: [{ verified: 'desc' }, { rating: 'desc' }],
      }),
      this.prisma.facility.findMany({
        where: { suspended: false },
        orderBy: [{ verified: 'desc' }, { name: 'asc' }],
      }),
    ]);

    return { doctors, facilities };
  }
}
