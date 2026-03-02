# BillBuddy — CLAUDE.md

## Project Overview

BillBuddy เป็น LIFF App (LINE Front-end Framework) สำหรับหารบิล วางแผนการเงิน และติดตามรายรับรายจ่าย
เปิดใช้งานใน LINE Browser เท่านั้น — ไม่มีหน้า Login เพราะใช้ LIFF auto-auth

### Repositories

- **API**: https://github.com/acelectic/money-assistant-api-nestjs
- **Web**: https://github.com/acelectic/money-assistant-fe-web-react

---

## Tech Stack

### Frontend (`money-assistant-fe-web-react`)

- **Runtime**: Bun
- **Build Tool**: Vite
- **Framework**: React + TypeScript
- **Styling**: TailwindCSS + shadcn/ui
- **State**: Zustand
- **Routing**: TanStack Router v1 (file-based)
- **Data Fetching**: TanStack Query v5
- **LIFF**: @line/liff SDK v2
- **Validation**: Zod

### Backend (`money-assistant-api-nestjs`)

- **Runtime**: Node.js
- **Package Manager**: pnpm
- **Framework**: NestJS + TypeScript
- **ORM**: Prisma
- **Auth**: JWT (Access Token 15m + Refresh Token 30d via httpOnly cookie)
- **Validation**: class-validator + class-transformer
- **API Docs**: Swagger (`@nestjs/swagger`) — used to generate OpenAPI spec for React Query + openapi-ts on the frontend
- **Testing**: Vitest

### Database

- **DB**: PostgreSQL

### Infrastructure

- **Deploy**: Contabo + k3s (cluster มีอยู่แล้ว)
- **Ingress**: Traefik (HTTPS required สำหรับ LIFF)
- **Container**: Docker

---

## Repository Structure

### API (`money-assistant-api-nestjs`)

```
├── src/
│   ├── auth/                     # JWT + LINE token verify
│   │   ├── auth.module.ts
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── strategies/
│   │       ├── jwt.strategy.ts
│   │       └── jwt-refresh.strategy.ts
│   ├── users/
│   ├── bills/
│   ├── bill-items/
│   ├── finance/                  # รายรับรายจ่าย
│   ├── forecast/                 # Financial forecast 12 เดือน
│   ├── saving/                   # มีกินมีเก็บ
│   ├── report/                   # Analytics & charts
│   ├── common/
│   │   ├── guards/               # JwtAuthGuard
│   │   ├── decorators/           # @CurrentUser()
│   │   ├── filters/              # GlobalExceptionFilter
│   │   └── pipes/                # ZodValidationPipe
│   ├── prisma/                   # PrismaService + PrismaModule
│   └── main.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── test/
│   ├── unit/
│   └── integration/
├── vitest.config.ts
├── bunfig.toml
└── package.json
```

### Web (`money-assistant-fe-web-react`)

```
├── src/
│   ├── components/
│   │   ├── ui/                   # shadcn/ui base components
│   │   ├── bill/
│   │   ├── finance/
│   │   ├── forecast/
│   │   └── saving/
│   ├── routes/                   # TanStack Router file-based routes
│   │   ├── __root.tsx            # root layout (QueryClientProvider, etc.)
│   │   ├── index.tsx             # / → Dashboard
│   │   ├── bills/
│   │   │   ├── index.tsx         # /bills
│   │   │   └── $billId.tsx       # /bills/:billId
│   │   ├── finance.tsx           # /finance
│   │   ├── forecast.tsx          # /forecast
│   │   ├── saving.tsx            # /saving
│   │   └── report.tsx            # /report
│   ├── routeTree.gen.ts          # auto-generated — ห้ามแก้มือ
│   ├── client/                   # auto-generated โดย openapi-ts — ห้ามแก้มือ
│   ├── stores/                   # Zustand stores
│   ├── hooks/                    # Custom hooks
│   ├── lib/
│   │   ├── liff.ts               # LIFF init & helpers
│   │   ├── api.ts                # Axios client setup + interceptors
│   │   └── utils.ts
│   ├── types/
│   └── main.tsx                  # liff.init() + router + QueryClient bootstrap
├── openapi-ts.config.ts
├── vite.config.ts
├── bunfig.toml
└── package.json
```

---

## Data Models (Prisma Schema)

```prisma
model User {
  id            String   @id @default(uuid())
  lineUserId    String   @unique
  displayName   String
  pictureUrl    String?
  savingPercent Float    @default(20)
  createdAt     DateTime @default(now())

  bills         BillMember[]
  createdBills  Bill[]
  paidItems     BillItem[]         @relation("Payer")
  splitItems    BillItemSplitter[]
  transactions  Transaction[]
  savingRecords SavingRecord[]
  forecasts     ForecastItem[]
  refreshTokens RefreshToken[]
}

model Bill {
  id        String     @id @default(uuid())
  name      String
  status    BillStatus @default(OPEN)
  createdBy String
  createdAt DateTime   @default(now())

  creator   User         @relation(fields: [createdBy], references: [id])
  members   BillMember[]
  items     BillItem[]
}

model BillMember {
  billId String
  userId String
  bill   Bill   @relation(fields: [billId], references: [id])
  user   User   @relation(fields: [userId], references: [id])
  @@id([billId, userId])
}

model BillItem {
  id        String   @id @default(uuid())
  billId    String
  name      String
  amount    Decimal
  payerId   String
  createdAt DateTime @default(now())

  bill      Bill               @relation(fields: [billId], references: [id])
  payer     User               @relation("Payer", fields: [payerId], references: [id])
  splitters BillItemSplitter[]
}

model BillItemSplitter {
  billItemId  String
  userId      String
  shareAmount Decimal

  billItem    BillItem @relation(fields: [billItemId], references: [id])
  user        User     @relation(fields: [userId], references: [id])
  @@id([billItemId, userId])
}

model Transaction {
  id         String          @id @default(uuid())
  userId     String
  type       TransactionType
  amount     Decimal
  category   String
  note       String?
  date       DateTime
  billItemId String?         // null = manual entry
  createdAt  DateTime        @default(now())

  user       User            @relation(fields: [userId], references: [id])
}

model SavingRecord {
  id           String   @id @default(uuid())
  userId       String
  billId       String
  myAmount     Decimal
  savingAmount Decimal
  percent      Float
  createdAt    DateTime @default(now())

  user         User     @relation(fields: [userId], references: [id])
}

model ForecastItem {
  id        String            @id @default(uuid())
  userId    String
  name      String
  amount    Decimal
  type      TransactionType
  frequency ForecastFrequency
  startDate DateTime
  endDate   DateTime?
  createdAt DateTime          @default(now())

  user      User              @relation(fields: [userId], references: [id])
}

model RefreshToken {
  id        String   @id @default(uuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())

  user      User     @relation(fields: [userId], references: [id])
}

enum BillStatus        { OPEN CLOSED }
enum TransactionType   { INCOME EXPENSE }
enum ForecastFrequency { MONTHLY YEARLY ONCE }
```

---

## Auth Flow

```
1. LIFF init → liff.getAccessToken() → LINE Access Token
2. POST /auth/login { lineAccessToken }
3. Backend verify token กับ LINE API → ได้ profile (userId, displayName, pictureUrl)
4. upsert User ใน DB (lineUserId เป็น unique key)
5. ออก JWT Access Token (15m) + Refresh Token (30d)
6. Access Token → response body → เก็บใน Zustand (memory only)
7. Refresh Token → httpOnly cookie
8. Axios interceptor ทำ silent refresh อัตโนมัติเมื่อได้รับ 401
```

---

## API Endpoints

```
# Auth
POST   /auth/login
POST   /auth/refresh
POST   /auth/logout

# Users
GET    /users/me
PATCH  /users/me

# Bills
GET    /bills
POST   /bills
GET    /bills/:id
PATCH  /bills/:id
DELETE /bills/:id
POST   /bills/:id/members
DELETE /bills/:id/members/:userId

# Bill Items
GET    /bills/:id/items
POST   /bills/:id/items
PATCH  /bills/:id/items/:itemId
DELETE /bills/:id/items/:itemId

# Transactions
GET    /transactions            # query: month, year, type, category
POST   /transactions
PATCH  /transactions/:id
DELETE /transactions/:id

# Saving
GET    /saving
GET    /saving/summary

# Forecast
GET    /forecast
POST   /forecast
PATCH  /forecast/:id
DELETE /forecast/:id
GET    /forecast/projection     # คาดการณ์ยอดเงินคงเหลือ 12 เดือน

# Report
GET    /report/monthly
GET    /report/category
GET    /report/compare
```

---

## Features

### 1. Bill Splitting

- สร้างบิล ตั้งชื่อได้ เพิ่มสมาชิกในบิล
- แต่ละรายการระบุผู้จ่าย 1 คน + ผู้หารอย่างน้อย 1 คน
- `shareAmount = amount / จำนวนผู้หาร`
- แชร์บิลผ่าน `liff.shareTargetPicker()` ส่ง Flex Message ใน LINE
- เมื่อมี BillItem assign มาหา user → auto-create Transaction (EXPENSE)

### 2. มีกินต้องมีเก็บ

- ตั้ง `savingPercent` ต่อ user (default 20%)
- `savingAmount = myAmount × savingPercent / 100`
- แสดง list รายการ + ยอดรวมที่ควรเก็บแต่ละเดือน

### 3. รายรับรายจ่าย

- บันทึก INCOME / EXPENSE ด้วยมือ หรือดึงจากบิลอัตโนมัติ
- Category: อาหาร, เดินทาง, บันเทิง, ที่พัก, สุขภาพ, อื่นๆ

### 4. Financial Forecast (12 เดือน)

- บันทึก ForecastItem รายจ่ายประจำที่รู้ล่วงหน้า (ค่าเช่า, ผ่อน, subscription)
- `GET /forecast/projection` คำนวณยอดคงเหลือรายเดือน 12 เดือนข้างหน้า
  - avg รายจ่าย 3 เดือนย้อนหลัง + ForecastItems − รายรับที่รู้แน่นอน
- Timeline กราฟยอดเงินคงเหลือ 12 เดือน
- เตือนเดือนที่คาดว่าเงินจะติดลบ

### 5. Report & Analytics

- ยอดรวมรายรับ/รายจ่ายแต่ละเดือน
- แยกตาม Category + % สัดส่วน
- เปรียบเทียบกับเดือนก่อน
- Line chart + Pie chart

---

## Development Commands

```bash
# ── API ──────────────────────────────────────
cd money-assistant-api-nestjs

pnpm install
pnpm run dev

# Prisma
pnpm prisma migrate dev
pnpm prisma generate
pnpm prisma studio

# Test
pnpm run test                 # run all (vitest)
pnpm run test:watch
pnpm run test:coverage

pnpm run build

# ── Web ──────────────────────────────────────
cd money-assistant-fe-web-react

bun install
bun run dev                   # Vite dev server

bun run build
bun run preview
```

---

## Vitest Config (`vitest.config.ts`)

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
    },
    include: ['test/**/*.spec.ts', 'src/**/*.spec.ts'],
  },
})
```

---

## Environment Variables

### Web (`.env`)

```
VITE_LIFF_ID=xxxx-xxxxxxx
VITE_API_URL=https://api.billbuddy.yourdomain.com
```

### API (`.env`)

```
NODE_ENV=development
PORT=3000
JOB_ENABLED=yes

DB_HOST=localhost
DB_READ_HOST=localhost
DB_PORT=5432
DB_NAME=billbuddy
DB_USERNAME=user
DB_PASSWORD=password
DB_SSL=no
DB_SCHEMA=public

REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PREFIX=billbuddy

BULL_BOARD_USER=admin
BULL_BOARD_PASSWORD=secret

JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=30d
JWT_RENEW_REFRESH_TOKEN=no

COOKIE_HTTP_ONLY=yes
COOKIE_SECURE=yes
COOKIE_SAME_SITE=lax
```

> **Note**: Access env vars via `appConfig` from `src/configs/app-config.ts` — never use `process.env` directly.

---

## Code Style & Conventions

- TypeScript strict mode ทุก project
- **Config**: ใช้ `appConfig` จาก `src/configs/app-config.ts` เสมอ — ห้ามใช้ `process.env` โดยตรง
- API response format: `{ data, message, statusCode }`
- Error handling ผ่าน NestJS `GlobalExceptionFilter`
- ทุก endpoint ต้องผ่าน `JwtAuthGuard` ยกเว้น `/auth/*`
- Frontend เรียก API ผ่าน `src/lib/api.ts` เท่านั้น (มี silent refresh interceptor)
- Branch: `feat/`, `fix/`, `chore/`
- Commit: conventional commits (`feat:`, `fix:`, `chore:`)

### DTO Pattern

- **ทุก DTO ต้องเป็น class** และวางใน `src/<module>/dto/<name>.dto.ts`
- ใช้ `class-validator` decorators เสมอ (ไม่ใช้ plain interface สำหรับ request body)
- ใช้ `class-transformer` (`@Type()`) เมื่อมี nested object หรือ number จาก query string
- ตกแต่งทุก field ด้วย `@ApiProperty()` / `@ApiPropertyOptional()` จาก `@nestjs/swagger`
- ลงทะเบียน `ValidationPipe` แบบ global ใน `main.ts` พร้อม `whitelist: true, transform: true`
- Setup Swagger ใน `main.ts` และ expose ที่ `/api/docs`

### Swagger / OpenAPI

- Frontend ใช้ React Query + openapi-ts เพื่อ generate typed client จาก OpenAPI spec
- Swagger spec export ที่ `/api/docs-json`
- ทุก controller ต้องมี `@ApiTags('module-name')`
- ทุก endpoint ที่ต้องการ auth ต้องมี `@ApiBearerAuth()`
- Response ใช้ `@ApiResponse()` หรือ `@ApiOkResponse()` เพื่อ document return type

---

## Routing (TanStack Router v1)

### Packages

```bash
bun add @tanstack/react-router
bun add -d @tanstack/router-plugin
```

### Vite Config (`vite.config.ts`)

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

export default defineConfig({
  plugins: [
    tanstackRouter({ target: 'react', autoCodeSplitting: true }), // must be before react()
    react(),
  ],
})
```

### File Naming Conventions (`src/routes/`)

| File                | URL                            |
| ------------------- | ------------------------------ |
| `__root.tsx`        | Root layout (always rendered)  |
| `index.tsx`         | `/`                            |
| `bills.tsx`         | `/bills` (layout)              |
| `bills/index.tsx`   | `/bills`                       |
| `bills/$billId.tsx` | `/bills/:billId`               |
| `finance.tsx`       | `/finance`                     |
| `-components/`      | Prefix `-` = ignored by router |

### Bootstrap (`main.tsx`)

```tsx
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen' // auto-generated

const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// after liff.init() and setupApiClient()
ReactDOM.createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <RouterProvider router={router} />
  </QueryClientProvider>,
)
```

### Root Layout (`src/routes/__root.tsx`)

```tsx
import { createRootRoute, Outlet } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: () => <Outlet />,
})
```

### Route File Pattern

```tsx
// src/routes/bills/$billId.tsx
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/bills/$billId')({
  component: BillDetailPage,
})

function BillDetailPage() {
  const { billId } = Route.useParams()
  // ...
}
```

### Rules

- `src/routeTree.gen.ts` ถูก generate อัตโนมัติ — **ห้ามแก้มือ**
- เพิ่ม prefix `-` ที่ชื่อไฟล์/โฟลเดอร์ที่ไม่ใช่ route (เช่น `-components/`, `-hooks/`)
- ใช้ `Route.useParams()`, `Route.useSearch()` แทน `useParams()` จาก react-router

---

## API Client Generation (`@hey-api/openapi-ts`)

### Packages

```bash
bun add -d @hey-api/openapi-ts
bun add @hey-api/client-axios axios @tanstack/react-query
```

### Config (`openapi-ts.config.ts` — รากโปรเจกต์)

```ts
import { defineConfig } from '@hey-api/openapi-ts'

export default defineConfig({
  input: 'http://localhost:3000/api/docs-json', // หรือ path ไฟล์ .json
  output: {
    path: 'src/client',
    format: 'prettier',
  },
  plugins: [
    '@hey-api/client-axios',
    {
      name: '@tanstack/react-query',
      // queryOptions: true,  // เปลี่ยน naming pattern ถ้าต้องการ
    },
  ],
})
```

### Script (`package.json`)

```json
{
  "scripts": {
    "generate-client": "openapi-ts"
  }
}
```

รัน: `bun run generate-client` → สร้างไฟล์ใน `src/client/`

### Output Structure

```
src/client/
  index.ts          # re-exports ทั้งหมด
  types.gen.ts      # TypeScript types จาก schema
  services.gen.ts   # SDK functions (getBills, createBill, …)
  @tanstack/
    react-query.gen.ts  # Query/Mutation options hooks
```

### Client Setup (`src/lib/api.ts`)

```ts
import { client } from '@hey-api/client-axios'
import { useAuthStore } from '@/stores/authStore'

export function setupApiClient() {
  client.setConfig({
    baseURL: import.meta.env.VITE_API_URL,
  })

  // inject JWT access token
  client.instance.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  })

  // silent refresh เมื่อได้รับ 401
  client.instance.interceptors.response.use(
    (res) => res,
    async (error) => {
      const original = error.config
      if (error.response?.status === 401 && !original._retry) {
        original._retry = true
        await refreshAccessToken() // POST /auth/refresh
        return client.instance(original)
      }
      return Promise.reject(error)
    },
  )
}
```

เรียก `setupApiClient()` ใน `main.tsx` ก่อน `liff.init()`

### Usage (React Query hooks)

```ts
import { useSuspenseQuery, useMutation } from '@tanstack/react-query'
import {
  getBillsOptions,
  createBillMutation,
} from '@/client/@tanstack/react-query.gen'

// Query
const { data } = useSuspenseQuery(getBillsOptions())

// Mutation
const { mutate } = useMutation(createBillMutation())
mutate({ body: { name: 'ข้าวเที่ยง' } })
```

### Rules

- **ห้ามแก้ไขไฟล์ใน `src/client/` โดยตรง** — ไฟล์เหล่านี้ถูก generate ทั้งหมด
- เพิ่ม `src/client/` ใน `.gitignore` (optional) หรือ commit ไว้เพื่อ CI
- Regenerate ทุกครั้งที่ backend Swagger เปลี่ยน: `bun run generate-client`
- Auth config ทำผ่าน `client.instance.interceptors` เท่านั้น — ไม่ผ่าน `setConfig({ auth })`

### DTO โครงสร้าง

```
src/
  auth/dto/          login.dto.ts
  users/dto/         update-user.dto.ts
  bills/dto/         create-bill.dto.ts  update-bill.dto.ts  add-member.dto.ts
  bill-items/dto/    create-bill-item.dto.ts  update-bill-item.dto.ts
  finance/dto/       create-transaction.dto.ts  update-transaction.dto.ts  transaction-query.dto.ts
  forecast/dto/      create-forecast-item.dto.ts  update-forecast-item.dto.ts
  report/dto/        report-query.dto.ts
```

---

## LIFF Notes

- ทำงานได้ใน LINE Browser เท่านั้น — ถ้าเปิดนอก LINE แสดงหน้า "กรุณาเปิดใน LINE"
- HTTPS บังคับ (Traefik จัดการ)
- `liff.init({ liffId })` ต้องเรียกก่อนทุกอย่างใน `main.tsx`
- `liff.getAccessToken()` → ส่งไป verify ที่ backend (`POST /auth/login`)
- `liff.shareTargetPicker()` → แชร์บิลใน LINE chat
