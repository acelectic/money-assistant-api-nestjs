import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import cookieParser from 'cookie-parser'
import 'dotenv/config'
import { AppModule } from './app.module'
import { appConfig } from './configs/app-config'
import { GlobalExceptionFilter } from './modules/common/filters/global-exception.filter'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.use(cookieParser())
  app.useGlobalFilters(new GlobalExceptionFilter())
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }))

  const config = new DocumentBuilder()
    .setTitle('BillBuddy API')
    .setDescription('BillBuddy — bill splitting, finance tracking, forecast')
    .setVersion('1.0')
    .addBearerAuth()
    .build()
  const document = SwaggerModule.createDocument(app, config)
  SwaggerModule.setup('api/docs', app, document)

  const shutdown = async (reason: string, err?: unknown) => {
    console.error(
      JSON.stringify({
        tag: 'app is shutting down',
        reason,
        err,
      }),
    )

    try {
      await app.close() // trigger OnModuleDestroy
    } catch (e: unknown) {
      console.error(
        JSON.stringify({
          tag: 'error during app.close()',
          error: e,
        }),
      )
    }

    setTimeout(() => {
      process.exit(1)
    }, 3000)
  }
  process.on('unhandledRejection', (reason) => {
    void shutdown('unhandledRejection', reason)
  })

  process.on('uncaughtException', (error) => {
    void shutdown('uncaughtException', error)
  })

  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  process.on('SIGTERM', async (): Promise<void> => {
    console.warn('🛑 SIGTERM received')
    await app.close()
    process.exit(0)
  })

  // eslint-disable-next-line @typescript-eslint/no-misused-promises
  process.on('SIGINT', async (): Promise<void> => {
    console.warn('🛑 SIGINT received')
    await app.close()
    process.exit(0)
  })

  const port = appConfig.PORT
  await app.listen(port, '0.0.0.0')
  console.log(`🚀 Application is running on port: ${port}`)
}

void bootstrap()
