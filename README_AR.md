# NoPixel Bot — دليل التثبيت بالعربية

بوت Discord عام متعدد السيرفرات مع لوحة تحكم ويب باللون الأسود والأزرق.

## المتطلبات
- Windows 10/11 أو Linux.
- Node.js إصدار 20 أو أحدث.
- تطبيق Bot من Discord Developer Portal.
- رابط عام HTTPS عند النشر على استضافة إنتاجية.

## 1) إنشاء تطبيق Discord
1. افتح https://discord.com/developers/applications
2. اختر New Application وسمّه NoPixel Bot.
3. من Bot أنشئ/أعد ضبط Token وانسخه إلى ملف `.env` في `DISCORD_TOKEN`.
4. فعّل Server Members Intent و Message Content Intent و Presence ليس مطلوباً.
5. من OAuth2 انسخ Application ID إلى `DISCORD_CLIENT_ID` و Client Secret إلى `DISCORD_CLIENT_SECRET`.
6. أضف Redirect URL المطابق لـ `DISCORD_REDIRECT_URI`، محلياً: `http://localhost:3000/auth/callback`.

## 2) تشغيل المشروع على Windows
1. فك ضغط الملف.
2. ثبّت Node.js 20 أو أحدث.
3. انسخ `.env.example` وسمّ النسخة `.env`.
4. ضع القيم الحقيقية في `.env`. لا ترسل Token لأي شخص ولا ترفعه إلى GitHub.
5. افتح Terminal داخل مجلد المشروع وشغّل:
   ```bash
   npm install
   npm start
   ```
6. افتح `http://localhost:3000` وسجّل الدخول عبر Discord.
7. اختر سيرفراً تملك فيه Manage Server، وتأكد أن البوت موجود فيه.

## 3) رابط دعوة البوت
استبدل CLIENT_ID بمعرّف التطبيق:
`https://discord.com/oauth2/authorize?client_id=CLIENT_ID&permissions=8&scope=bot%20applications.commands`

ملاحظة: صلاحية 8 (Administrator) في رابط الدعوة أعلاه واسعة ومخصصة للاختبار فقط. للإنتاج أنشئ رابطاً بصلاحيات محدودة تناسب ميزاتك، ولا تمنح Administrator دون حاجة.

## ما يعمل في هذه النسخة
- تسجيل دخول لوحة التحكم عبر Discord OAuth2.
- اختيار السيرفرات التي يملك المستخدم فيها Manage Server.
- حفظ إعدادات مستقلة لكل سيرفر في `data/guilds.json`.
- Welcome / Goodbye، Auto Roles، AutoMod الأساسي، Logs، Tickets بالأزرار، XP، Auto Responder، Starboard، Temporary Voice Channels.
- أوامر Slash: ping, server, user, ban, kick, timeout, warn, clear, ticket, suggest, leaderboard, giveaway.

## ملاحظات مهمة قبل النشر العام
هذه نسخة أساس قابلة للتشغيل وليست بعدُ بديلاً كاملاً عن خدمات PRO BOT. بعض أقسام الواجهة هي إعدادات تأسيسية أو أماكن تجهيز للمرحلة التالية:
- Twitch / YouTube / Kick / Reddit تحتاج ربط API أو Webhook لكل خدمة.
- Statistics و Control Panel Logs و Mod Actions تحتاج صفحات تقارير كاملة.
- Temp Links يحتاج واجهة توليد روابط مؤقتة.
- Colors و Self-Assignable Roles تحتاج واجهة تفاعل منشورة في Discord.
- Anti-Raid حالياً يصدر تنبيهاً عند بلوغ حد دخول الأعضاء؛ لا ينفذ حظراً آلياً.
- VIP Protection حالياً إعداد تأسيسي.
- أوامر التحذير تسجل في قناة Logs ولا تنشئ نظام نقاط/سجل تحذيرات دائم بعد.

## النشر والاستضافة
لا تجعل جهازك الشخصي هو الاستضافة الدائمة. استخدم VPS أو منصة Node.js تدعم تشغيل خدمة طويلة الأمد، واضبط:
- متغيرات البيئة من لوحة الاستضافة.
- `NODE_ENV=production`.
- رابط HTTPS و Redirect URI مطابق.
- نسخاً احتياطية دورية لمجلد `data`.
- مراقبة الأخطاء وإعادة التشغيل التلقائي.

## الأمان
- لا تشارك Bot Token أو Client Secret.
- لا ترفع `.env` إلى مستودع عام.
- استخدم HTTPS في الإنتاج.
- راجع صلاحيات البوت، ورتبة البوت يجب أن تكون أعلى من الرتب التي يديرها.
- راجع قوانين Discord Developer Policy و Developer Terms قبل الإطلاق العام.
