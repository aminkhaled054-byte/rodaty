#!/bin/bash
# إعادة بناء الحزمة من المصدر الثابت tools/index.pre-bundle.html
# الترتيب مهم: versions الأول (بيكتب app-ver.js من CACHE) ← بناء ← versions تاني
# (يعيد هاش app.bundle.js في index.html). لو البناء قبل versions، الباندل بيشيل
# رقم النسخة القديم جوّه app-ver.js.
set -e
cd "$(dirname "$0")/.."
cp tools/index.pre-bundle.html index.html
node tools/versions.mjs | tail -1
node tools/build-bundles.mjs
node tools/versions.mjs | tail -1
git checkout HEAD -- "manager (2).html" 2>/dev/null || true
