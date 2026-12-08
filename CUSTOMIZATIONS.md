# WeKan Customizations (mehrabzn fork)

## 1. اعمال فوری تم جدید (بدون بیلد مجدد)

بهترین راه برای دیدن ظاهر جدید همین حالا:

1. افزونه **Stylus** یا **Stylebot** را روی مرورگر نصب کنید.
2. محتوای CSS را از این آدرس کپی کنید:
   https://raw.githubusercontent.com/mehrabzn/wekan/main/client/components/main/modern-theme.css
3. برای دامنه WeKan خود ذخیره کنید.

ظاهر فوراً اعمال می‌شود.

## 2. فایل‌های اضافه‌شده

- `client/components/main/modern-theme.css` — تم تیره حرفه‌ای
- `imports/features/chat/messages.js` — مدل و متدهای چت
- `imports/features/chat/chat.html` — قالب UI چت
- `imports/features/letters/letters.js` — مدل نامه‌ها
- `imports/features/letters/letters.html` — قالب UI نامه‌ها

## 3. نکته مهم درباره Docker

Dockerfile رسمی WeKan یک ZIP پیش‌ساخته دانلود می‌کند. فایل‌های سفارشی به‌طور خودکار وارد image نمی‌شوند مگر اینکه فرآیند بیلد Meteor را تغییر دهید یا CSS را به‌صورت استاتیک تزریق کنید.

برای فعال‌سازی کامل چت و نامه‌ها نیاز به import ماژول‌ها، ثبت قالب‌ها و اضافه کردن route در کد متئور است.

## آپدیت سرور

```bash
cd ~/wekan-custom
git pull origin main
docker compose up -d --build
```

برای تم، از روش Stylus استفاده کنید تا فوراً نتیجه را ببینید.
