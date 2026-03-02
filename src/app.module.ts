import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { PrismaModule } from './prisma/prisma.module'
import { AuthModule } from './auth/auth.module'
import { UsersModule } from './users/users.module'
import { BillsModule } from './bills/bills.module'
import { BillItemsModule } from './bill-items/bill-items.module'
import { FinanceModule } from './finance/finance.module'
import { SavingModule } from './saving/saving.module'
import { ForecastModule } from './forecast/forecast.module'
import { ReportModule } from './report/report.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UsersModule,
    BillsModule,
    BillItemsModule,
    FinanceModule,
    SavingModule,
    ForecastModule,
    ReportModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
