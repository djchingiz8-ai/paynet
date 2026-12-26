PAYNET HISOB PRO — O‘RNATISH

1. Firebase Console: https://console.firebase.google.com/
2. Project: paynet-66ddb
3. Authentication -> Sign-in method -> Email/Password ni yoqing.
4. Firestore Database yarating.
5. Firestore Rules bo‘limiga firestore.rules faylidagi qoidalarni joylang va Publish bosing.
6. Fayllarni bitta papkaga joylang.
7. Saytni hostingga (Firebase Hosting, GitHub Pages yoki boshqa HTTPS hosting) joylang.
   ES module importlari sababli index.html ni oddiy file:// orqali ochmang.

HISOBLASH:
Paynet qoldig‘i = Paynet yozuvlari + Leviy + Terminal - Xarajat.
SIM-karta yozuvi dona hisoblagichini oshiradi, balansga pul qo‘shmaydi.

ESLATMA:
Firebase config ichidagi apiKey web ilova identifikatori hisoblanadi, lekin xavfsizlik Firestore Rules bilan ta’minlanadi.
Email/Password Authentication yoqilmagan bo‘lsa kirish/ro‘yxatdan o‘tish ishlamaydi.
