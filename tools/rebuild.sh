#!/bin/bash
# إعادة بناء الحزمة من المصدر: index.pre-bundle.html (قائمة الـ١٢٠ سكربت + ١٥ ستايل)
# لازم بعد أي تعديل على أي ملف .js/.css — الباندل مش بيتحدّث لوحده.
set -e
cd "$(dirname "$0")/.."
cp tools/index.pre-bundle.html index.html
node tools/build-bundles.mjs
node tools/versions.mjs | tail -1
git checkout HEAD -- "manager (2).html" 2>/dev/null || true
