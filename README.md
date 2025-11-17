# 🏨 Volo - منصة حجز الفنادق في الجزائر

منصة شاملة لحجز الفنادق مصممة خصيصاً للجزائر مع دعم الدفع الإلكتروني عبر SATIM.

## 🎯 جاهز للنشر على Vercel!

✅ **تم إصلاح جميع مشاكل البناء**  
✅ **Vercel-optimized configuration**  
✅ **Ready for production deployment**

## ✨ الميزات الرئيسية

- 🏨 **إدارة الفنادق**: تسجيل وإدارة الفنادق مع دعم التوثيق
- 🔍 **البحث المتقدم**: بحث ذكي مع فلاتر متعددة
- 💳 **الدفع الآمن**: دعم SATIM وBayam والدفع عند الوصول
- 📱 **تصميم متجاوب**: يعمل على جميع الأجهزة
- 🌐 **متعدد اللغات**: العربية والفرنسية
- ⭐ **نظام التقييمات**: تقييمات شاملة من الضيوف
- 📊 **لوحات التحكم**: لوحة تحكم للعملاء وأصحاب الفنادق والإدارة

## 🛠️ التقنيات المستخدمة

- **Frontend**: Next.js 14, TypeScript, TailwindCSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Authentication**: NextAuth.js
- **UI Components**: Radix UI, Framer Motion
- **Payments**: SATIM (الجزائر), SendGrid (Email)
- **Styling**: TailwindCSS, CSS-in-JS

## 📋 المتطلبات

- Node.js 18+
- PostgreSQL 13+
- npm أو yarn

## 🚀 التثبيت والإعداد

### 1. تحميل وتثبيت المشروع

```bash
# نسخ المستودع
git clone <repository-url>
cd volo

# تثبيت المكتبات
npm install
```

### 2. إعداد قاعدة البيانات

#### إنشاء قاعدة البيانات
```sql
-- الاتصال بقاعدة PostgreSQL
psql -U postgres

-- إنشاء قاعدة البيانات
CREATE DATABASE volo;

-- إنشاء المستخدم (اختياري)
CREATE USER volo_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE volo TO volo_user;
```

#### إعداد متغيرات البيئة

انسخ ملف البيئة النموذجي:
```bash
cp .env.example .env
```

املأ المتغيرات في ملف `.env`:

```env
# قاعدة البيانات
DATABASE_URL="postgresql://volo_user:your_password@localhost:5432/volo?schema=public"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-super-secret-key-minimum-32-characters-long"

# SATIM Payment Gateway (الجزائر)
SATIM_MERCHANT_ID="your-merchant-id"
SATIM_API_KEY="your-api-key"
SATIM_SECRET_KEY="your-secret-key-for-signature"
SATIM_ENDPOINT="https://test.satim.dz/payment/rest/register.do"
SATIM_CURRENCY="012"

# Email (SendGrid)
SENDGRID_API_KEY="SG...."
SENDGRID_FROM_EMAIL="noreply@volo.dz"
SENDGRID_FROM_NAME="Volo"

# Platform Settings
PLATFORM_COMMISSION_RATE="0.15"
PLATFORM_NAME="Volo"
PLATFORM_EMAIL="support@volo.dz"
PLATFORM_PHONE="+213123456789"
```

### 3. تهيئة قاعدة البيانات

```bash
# إنشاء مخطط قاعدة البيانات
npm run db:push

# ملء البيانات التجريبية
npm run seed
```

### 4. تشغيل المشروع

```bash
# وضع التطوير
npm run dev

# بناء الإنتاج
npm run build

# تشغيل الإنتاج
npm start
```

## 👥 المستخدمين التجريبيين

بعد تشغيل الـ seed، يمكنك تسجيل الدخول بـ:

- **المدير**: `admin@volo.dz` / `admin123`
- **صاحب فندق**: `owner@volo.dz` / `owner123`  
- **ضيف**: `guest@volo.dz` / `guest123`

## 📁 هيكل المشروع

```
volo/
├── app/                    # صفحات Next.js
│   ├── api/               # API Routes
│   │   ├── auth/          # المصادقة
│   │   ├── hotels/        # عمليات الفنادق
│   │   └── bookings/      # عمليات الحجوزات
│   ├── hotel/[slug]/      # صفحة تفاصيل الفندق
│   ├── search/            # صفحة البحث
│   └── globals.css        # الأنماط العامة
├── components/            # المكونات
│   ├── ui/                # مكونات UI أساسية
│   ├── layout/            # مكونات التخطيط
│   ├── search/            # مكونات البحث
│   └── booking/           # مكونات الحجز
├── lib/                   # المكتبات المساعدة
│   ├── utils.ts           # وظائف مساعدة
│   ├── prisma.ts          # عميل قاعدة البيانات
│   ├── auth.ts            # إعدادات المصادقة
│   ├── satim.ts           # دفع SATIM
│   └── email.ts           # إرسال الإيميل
├── prisma/                # قاعدة البيانات
│   ├── schema.prisma      # مخطط قاعدة البيانات
│   └── seed.ts            # بيانات تجريبية
└── public/                # الملفات العامة
```

## 🔧 إعدادات مخصصة

### SATIM (للدفع الجزائري)

1. سجل في [بوابة SATIM](https://www.satim.dz)
2. احصل على معرف التاجر ومفاتيح API
3. حدث المتغيرات في `.env`

### SendGrid (للإيميل)

1. أنشئ حساب في [SendGrid](https://sendgrid.com)
2. أنشئ API Key
3. حدث متغيرات الإيميل في `.env`

## 📚 API الوثائق

### Hotels API

```typescript
GET /api/hotels
Query Parameters:
- destination: string
- checkIn: date
- checkOut: date
- guests: number
- minPrice: number
- maxPrice: number
- starRating: number
- propertyType: string
```

### Bookings API

```typescript
POST /api/bookings
Body: {
  hotelId: string
  roomId: string
  checkIn: string
  checkOut: string
  guests: number
  guestDetails: object
  paymentMethod: 'CIB' | 'EDHAHABIA' | 'PAY_AT_PROPERTY'
}

GET /api/bookings?reference=string
```

## 🧪 الاختبار

```bash
# فحص الأخطاء
npm run lint

# إنشاء البنية
npm run build

# تشغيل قاعدة البيانات Studio
npm run db:studio
```

## 🚀 النشر

### Vercel (موصى به)

1. اربط مستودع GitHub بـ Vercel
2. أضف متغيرات البيئة في إعدادات Vercel
3. النشر سيتم تلقائياً

### Docker

```dockerfile
# Dockerfile example
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000
CMD ["npm", "start"]
```

## 🛡️ الأمان

- جميع كلمات المرور محمية بـ bcrypt
- جلسات آمنة مع NextAuth.js
- تحقق من صحة البيانات باستخدام Zod
- إعدادات CORS وHeaders الأمنية
- منع SQL Injection مع Prisma ORM

## 🤝 المساهمة

1. Fork المشروع
2. إنشاء branch للميزة الجديدة (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push للـ branch (`git push origin feature/amazing-feature`)
5. فتح Pull Request

## 📝 الترخيص

هذا المشروع مرخص تحت رخصة MIT - انظر ملف [LICENSE](LICENSE) للتفاصيل.

## 📞 الدعم

للحصول على الدعم:
- البريد الإلكتروني: support@volo.dz
- الهاتف: +213 123 456 789

## 🙏 شكر وتقدير

- فريق تطوير Next.js
- مجتمع Prisma
- مصممو SATIM
- مجتمع TailwindCSS

---

**تم تطوير هذا المشروع بـ ❤️ في الجزائر**