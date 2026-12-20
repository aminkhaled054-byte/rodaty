# فولدر الاستقبال — التمهيدي

كل وكيل بيكتب **جوه فولدره هو بس**:

- `group-a-abtthjhkh/` — أ ب ت ث ج ح خ
- `group-b-dthrzshs/` — د ذ ر ز س ش ص
- `group-c-dttzghfq/` — ض ط ظ ع غ ف ق
- `group-d-klmnhwy-mudud-nums/` — ك ل م ن ه و ي + المدود + الأرقام

## القواعد

1. ملف لكل درس، اسمه بالـid: `pre-let-0.json` · `pre-num-3.json`.
2. الشكل بالحرف زي `docs/tamhidi-contract.md`. أي مفتاح زيادة = مرفوض.
3. **مفيش صوت ومفيش صور جديدة.** النص بس، والصوت بيتولد من النص بأداة واحدة.
4. **مفيش push ومفيش لمس `main`.** المدمج بس هو اللي بيدمج.
5. قبل التسليم: `node tools/tamhidi-validate.mjs content/tamhidi-incoming/<فولدرك>`
   لازم يطلع `PASS` وصفر أخطاء.
