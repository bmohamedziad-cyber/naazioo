# Nazio | Web Design — الموقع 3D

## كيفاش تطلعو أونلاين
- **Cloudflare Pages ولا Netlify**: ارفع الدوسي كامل (فيه index.html) كيما راهو. ما يحتاج حتى build.
- Netlify Drop: اسحب الدوسي لـ https://app.netlify.com/drop

## الملفات
- `index.html`: كل الكتابة (بدّل النصوص هنا).
- `css/style.css`: الألوان والتصميم (الألوان في `:root` الفوق).
- `js/main.js`: القائمة، الـ tilt تاع الأجهزة، وتحميل الـ 3D.
- `js/hero3d.js`: مشهد الـ 3D (Three.js مضمّن فيه، ما يحتاج حتى رابط خارجي).
- `assets/`: التصاور والخط Tajawal.
- `src/`: الكود الأصلي تاع الـ 3D، للتعديل برك (الموقع ما يحتاجوش).

## إذا بدّلت في src/hero3d.js
```
npm install three@0.188.0 esbuild
npx esbuild src/hero3d.js --bundle --format=esm --minify --outfile=js/hero3d.js
```
