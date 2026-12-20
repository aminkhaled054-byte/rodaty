/* فحص تباين WCAG للأزواج المهمة */
const pairs=[
 ['نص أساسي على خلفية',      '#241407','#F6DCAE'],
 ['نص ثانوي على خلفية',       '#6A4C2F','#F6DCAE'],
 ['نص أساسي على كارت',        '#241407','#FFFCF4'],
 ['عنوان خطوة ١ (teal)',      '#0A6E5F','#FFFCF4'],
 ['عنوان خطوة ٢ (blue)',      '#2B6CB0','#FFFCF4'],
 ['عنوان خطوة ٣ (purple)',    '#6B46C1','#FFFCF4'],
 ['عنوان خطوة ٤ (coral)',     '#B8450F','#FFFCF4'],
 ['عنوان خطوة ٥ (gold)',      '#9A6A00','#FFFCF4'],
 ['اختيار أزرق',              '#1F3F6B','#E8F0FE'],
 ['اختيار أخضر',              '#1F5238','#E6F5EC'],
 ['اختيار بنفسجي',            '#3B2A63','#EFE9FA'],
 ['خطأ',                      '#A8431F','#FBEFD9'],
];
function lum(hex){const c=[1,3,5].map(i=>parseInt(hex.substr(i,2),16)/255).map(v=>v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4));return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];}
for(const [n,fg,bg] of pairs){const a=lum(fg),b=lum(bg);const r=(Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);console.log(n.padEnd(26), r.toFixed(2)+':1', r>=4.5?'✓':'✗');}
