# WeKan Customizations (mehrabzn fork)

## اعمال فوری تم (توصیه فعلی)

1. افزونه **Stylus** را نصب کنید.
2. CSS را از این آدرس کپی کنید:
   https://raw.githubusercontent.com/mehrabzn/wekan/main/client/components/main/modern-theme.css
3. برای دامنه WeKan ذخیره کنید.

این روش فوراً کار می‌کند و نیازی به بیلد مجدد ندارد.

## فایل‌های موجود

- `client/components/main/modern-theme.css`
- `imports/features/chat/` (مدل + قالب)
- `imports/features/letters/` (مدل + قالب)

## تزریق CSS داخل image

برای اینکه CSS داخل image قرار گیرد، این خط را نزدیک انتهای Dockerfile اضافه کنید:

```dockerfile
COPY client/components/main/modern-theme.css /build/public/modern-theme.css
```

سپس فایل در آدرس `/modern-theme.css` قابل دسترس خواهد بود.

## یکپارچه‌سازی چت و نامه‌ها

قالب‌ها آماده‌اند. برای فعال‌سازی کامل نیاز به:
1. import ماژول‌ها در server و client
2. ثبت قالب Blaze
3. اضافه کردن route و لینک منو

این کار نیازمند تغییرات بیشتر در کد متئور است.

## آپدیت

```bash
cd ~/wekan-custom
git pull origin main
docker compose up -d --build
```
