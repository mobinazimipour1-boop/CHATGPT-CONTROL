# CHATGPT CONTROL — iOS

برنامهٔ iPhone با رابط فارسی برای پنل کنترل رایانه. دستیار داخل برنامه **JARVIS** نام دارد.

## وضعیت فعلی
- رابط فارسی و راست‌به‌چپ با طراحی تیره
- پنل وضعیت اتصال به رایانهٔ ویندوز
- بخش مجوزهای مشاهدهٔ صفحه، موس و صفحه‌کلید
- پیش‌نمایش صفحهٔ رایانه
- بخش گفت‌وگو با JARVIS (فعلاً نمایشی و محلی)
- دکمه‌های درخواست اتصال و توقف

**مهم:** این نسخه فعلاً رابط کاربری اولیه است. اتصال شبکه‌ای به ویندوز، انتقال تصویر زنده، کنترل موس/صفحه‌کلید و اتصال به مدل هوش مصنوعی هنوز پیاده‌سازی نشده‌اند. هیچ کنترلی در پس‌زمینه انجام نمی‌شود. قابلیت‌های کنترل فقط باید با اجازهٔ روشن کاربر، تأیید جداگانه و امکان توقف فوری اضافه شوند.

## ساخت پروژه
این مخزن از XcodeGen استفاده می‌کند:

```bash
brew install xcodegen
xcodegen generate
open CHATGPT-CONTROL.xcodeproj
```

در Xcode طرح (Scheme) با نام `JARVIS` را انتخاب کنید و روی شبیه‌ساز iPhone اجرا کنید.

## ساخت خودکار
با هر Push به شاخهٔ `main`، GitHub Actions پروژه را روی macOS برای iOS Simulator می‌سازد.

ساخت موفق برای شبیه‌ساز به معنی آماده بودن فایل نصب روی iPhone واقعی نیست؛ نصب روی دستگاه واقعی به امضای معتبر اپل نیاز دارد.

## سرویس وب JARVIS روی Render

یک backend پایه و مستقل در پوشهٔ `server/` اضافه شده است. این سرویس با Node.js و بدون وابستگی خارجی اجرا می‌شود و Dockerfile ریشهٔ مخزن برای استقرار آن در Render استفاده می‌شود.

مسیرهای آزمایشی:
- `GET /` — پیام وضعیت سرویس
- `GET /healthz` — بررسی سلامت برای Render
- `GET /api/status` — وضعیت سرویس و یکپارچه‌سازی‌ها
- `POST /api/command` — فعلاً عمداً غیرفعال است و هیچ فرمانی اجرا نمی‌کند.

### استقرار در Render
- نوع سرویس: Web Service
- مخزن: `mobinazimipour1-boop/CHATGPT-CONTROL`
- شاخه: `main`
- Runtime: Docker
- Root Directory: خالی
- Dockerfile Path: `./Dockerfile`
- Docker Build Context Directory: `.`
- Docker Command و Pre-Deploy Command: خالی
- Health Check Path: `/healthz`
- Compute: Free

**محدودیت فعلی:** این backend هنوز به ChatGPT، اپ iOS یا Windows Companion متصل نیست. کنترل از راه دور رایانه، اجرای فرمان‌ها، دریافت تصویر صفحه و APIهای دارای دسترسی کاربری هنوز پیاده‌سازی نشده‌اند. هیچ کلید یا رمز محرمانه‌ای را داخل کد یا مخزن قرار ندهید.


## Cross-platform roadmap

The shared web, Windows, iOS, and Android architecture and proposed API contract are documented in [docs/CROSS_PLATFORM_PLAN.md](docs/CROSS_PLATFORM_PLAN.md). This is a roadmap, not a claim that pairing or remote commands are already implemented. Each device requires its own companion app and explicit user consent.


## DOOM: INFINITY WAR game prototype

A touch-friendly, offline-capable PWA prototype for Android and desktop browsers is in [`game/`](game/). It is currently local single-player; online multiplayer and native APK/EXE packaging are future steps. See [`game/README.md`](game/README.md) for run and install notes.
