import 'dotenv/config'
import * as Joi from 'joi'
import ms from 'ms'

type IConfigKey = keyof typeof appConfig
type IJoiObject = { [p in IConfigKey]: Joi.Schema }

export const appConfig = {
  NODE_ENV: process.env.NODE_ENV,
  PORT: +(process.env.PORT ?? 3000),
  JOB_ENABLED: process.env.JOB_ENABLED === 'yes',

  DB_HOST: process.env.DB_HOST,
  DB_READ_HOST: process.env.DB_READ_HOST,
  DB_PORT: +(process.env.DB_PORT ?? 5432),
  DB_NAME: process.env.DB_NAME,
  DB_USERNAME: process.env.DB_USERNAME,
  DB_PASSWORD: process.env.DB_PASSWORD,
  DB_SSL: process.env.DB_SSL === 'yes',
  DB_SCHEMA: process.env.DB_SCHEMA,

  REDIS_HOST: process.env.REDIS_HOST,
  REDIS_PORT: +(process.env.REDIS_PORT ?? 6379),
  REDIS_PREFIX: process.env.REDIS_PREFIX,

  BULL_BOARD_USER: process.env.BULL_BOARD_USER,
  BULL_BOARD_PASSWORD: process.env.BULL_BOARD_PASSWORD,

  JWT_SECRET: process.env.JWT_SECRET ?? 'jwt-secret',
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET ?? 'jwt-refresh-secret',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN as ms.StringValue,
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN as ms.StringValue,
  JWT_RENEW_REFRESH_TOKEN: process.env.JWT_RENEW_REFRESH_TOKEN === 'yes',

  COOKIE_HTTP_ONLY: process.env.COOKIE_HTTP_ONLY === 'yes',
  COOKIE_SECURE: process.env.COOKIE_SECURE === 'yes',
  COOKIE_SAME_SITE: process.env.COOKIE_SAME_SITE as 'none' | 'lax' | 'strict',
} as const

const JoiObject: IJoiObject = {
  NODE_ENV: Joi.valid('production', 'development', 'test'),
  PORT: Joi.number().required(),
  JOB_ENABLED: Joi.valid('yes', 'no').required(),

  DB_HOST: Joi.string().required(),
  DB_READ_HOST: Joi.string().required(),
  DB_PORT: Joi.number().required(),
  DB_NAME: Joi.string().required(),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_SSL: Joi.valid('yes', 'no').required(),
  DB_SCHEMA: Joi.string().required(),

  JWT_SECRET: Joi.string().required(),
  JWT_REFRESH_SECRET: Joi.string().required(),
  JWT_EXPIRES_IN: Joi.string().required(),
  JWT_REFRESH_EXPIRES_IN: Joi.string().required(),
  JWT_RENEW_REFRESH_TOKEN: Joi.valid('yes', 'no').required(),

  REDIS_HOST: Joi.string().required(),
  REDIS_PORT: Joi.number().required(),

  REDIS_PREFIX: Joi.string().required(),
  BULL_BOARD_USER: Joi.string().required(),
  BULL_BOARD_PASSWORD: Joi.string().required(),

  COOKIE_HTTP_ONLY: Joi.valid('yes', 'no').required(),
  COOKIE_SECURE: Joi.valid('yes', 'no').required(),
  COOKIE_SAME_SITE: Joi.valid('none', 'lax', 'strict').required(),
}

export const validationSchema = Joi.object<IJoiObject>(JoiObject)
