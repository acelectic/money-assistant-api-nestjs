import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { validationSchema } from './configs/app-config'
import { AuthModule } from './modules/auth/auth.module'
import { BillItemsModule } from './modules/bill-items/bill-items.module'
import { BillsModule } from './modules/bills/bills.module'
import { FinanceModule } from './modules/finance/finance.module'
import { ForecastModule } from './modules/forecast/forecast.module'
import { PrismaModule } from './modules/prisma/prisma.module'
import { ReportModule } from './modules/report/report.module'
import { SavingModule } from './modules/saving/saving.module'
import { UsersModule } from './modules/users/users.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validationSchema }),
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
