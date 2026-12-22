/* صور الكلمات اللي مالهاش إيموجي — SVG مرسوم عندنا.
   الاسم بيتطابق مع نص الخيار بالحرف، وبعد شيل «ال» التعريف.
   القيمة ممكن تكون إيموجي (بتتكتب كنص) أو <svg> (بيترسم).
   القاعدة: مفيش صورة إلا لو معناها مطابق للكلمة بالظبط — صورة غلط أسوأ من مفيش صورة. */
window.WORD_PIC = {
  /* ---------- عربي: كلمات درس الألف ---------- */
  'قَرَأَ': '<svg viewBox="14 8 36 44" width="64" height="64" aria-hidden="true"><circle cx="32" cy="20" r="8" fill="#F0C9A4"/><path d="M24 17c1-6 5-9 8-9s7 3 8 9" fill="#4A3B2A"/><circle cx="29" cy="20" r="1.4" fill="#4A3B2A"/><circle cx="35" cy="20" r="1.4" fill="#4A3B2A"/><path d="M30 24c1.4 1.2 3.6 1.2 5 0" stroke="#C0392B" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M18 33h13l1 3-1 3H18z" fill="#E8F1FB" stroke="#2E6FA7" stroke-width="1.6"/><path d="M46 33H33l-1 3 1 3h13z" fill="#E8F1FB" stroke="#2E6FA7" stroke-width="1.6"/><path d="M32 33v6" stroke="#2E6FA7" stroke-width="1.6"/><path d="M20 37h9M35 37h9" stroke="#9DBEDC" stroke-width="1.2"/><rect x="18" y="45" width="28" height="5" rx="2.5" fill="#D9A05B"/></svg>',
  'فَأْر': '🐭',
  'مَوْز': '🍌',
  'دَجَاجَة': '🐔',
  'بَطَّة': '🦆',
  'أَسَد': '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="22" fill="#E8A33D"/><circle cx="17" cy="15" r="5.5" fill="#E8A33D"/><circle cx="47" cy="15" r="5.5" fill="#E8A33D"/><circle cx="17" cy="15" r="2.6" fill="#C98A2E"/><circle cx="47" cy="15" r="2.6" fill="#C98A2E"/><circle cx="32" cy="32" r="15" fill="#F7C873"/><circle cx="26" cy="29" r="2" fill="#4A3B2A"/><circle cx="38" cy="29" r="2" fill="#4A3B2A"/><ellipse cx="32" cy="40" rx="9" ry="7" fill="#FFF3D6"/><path d="M32 35.5l3.4 3.2h-6.8z" fill="#6B4A2A"/><path d="M32 38.7v3.1M32 41.8c-1.6 1.9-4 1.9-5.4.2M32 41.8c1.6 1.9 4 1.9 5.4.2" stroke="#6B4A2A" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M18 38l6 1.6M18 44l6-1.2M46 38l-6 1.6M46 44l-6-1.2" stroke="#8A6A3A" stroke-width="1.2" stroke-linecap="round"/></svg>',
  'سَأَلَ': '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="24" cy="26" r="9" fill="#F0C9A4"/><path d="M15 22c1-6 5-9 9-9s8 3 9 9" fill="#4A3B2A"/><circle cx="21" cy="26" r="1.4" fill="#4A3B2A"/><circle cx="27" cy="26" r="1.4" fill="#4A3B2A"/><ellipse cx="24" cy="30.5" rx="2.2" ry="1.8" fill="#C0392B"/><path d="M24 35c3 0 6-2 8-5" stroke="#E0B08A" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M32 30l6-9" stroke="#F0C9A4" stroke-width="4.5" stroke-linecap="round"/><circle cx="39" cy="19.5" r="3.2" fill="#F0C9A4"/><rect x="34" y="2" width="22" height="15" rx="7" fill="#fff" stroke="#2E6FA7" stroke-width="1.6"/><text x="45" y="14" text-anchor="middle" font-family="Tajawal,Cairo,sans-serif" font-size="11" font-weight="900" fill="#2E6FA7">؟</text><path d="M18 45h20" stroke="#D9A05B" stroke-width="3" stroke-linecap="round"/></svg>',
  'زَهْرَة': '🌸',
  'لَبَن': '🥛',
  'رُمَّان': '<img src="assets/img/opt-rumman.webp" alt="رمان" class="opt-img">',

  /* ---------- إنجليزي: كلمات الحروف (KG1 + KG2) ---------- */
  'apple': '🍎',
  'ball': '⚽',
  'cat': '🐱',
  'dog': '🐶',
  'egg': '🥚',
  'fish': '🐟',
  'goat': '🐐',
  'hat': '🎩',
  'insect': '🐛',
  'kite': '🪁',
  'lion': '🦁',
  'moon': '🌙',
  'nose': '👃',
  'orange': '🍊',
  'pencil': '✏️',
  'queen': '👸',
  'rabbit': '🐰',
  'sun': '☀️',
  'train': '🚂',
  'umbrella': '☂️',
  'van': '🚐',
  'watch': '⌚',
  'zebra': '🦓',
  'jam': '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><rect x="16" y="14" width="32" height="8" rx="3" fill="#B23A2E"/><rect x="18" y="20" width="28" height="32" rx="5" fill="#F4E3C8"/><rect x="21" y="26" width="22" height="20" rx="3" fill="#C0392B"/><rect x="24" y="30" width="16" height="12" rx="2" fill="#FFF6E6"/><path d="M28 36c2-2 6-2 8 0" stroke="#C0392B" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="18" y="52" width="28" height="4" rx="2" fill="#D9C4A3"/></svg>',
  'xylophone': '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><rect x="8" y="18" width="48" height="8" rx="4" fill="#C9A227"/><rect x="8" y="42" width="48" height="8" rx="4" fill="#C9A227"/><rect x="13" y="24" width="6" height="20" rx="2" fill="#E74C3C"/><rect x="21" y="25" width="6" height="18" rx="2" fill="#F39C12"/><rect x="29" y="26" width="6" height="16" rx="2" fill="#F1C40F"/><rect x="37" y="27" width="6" height="14" rx="2" fill="#27AE60"/><rect x="45" y="28" width="6" height="12" rx="2" fill="#2980B9"/><circle cx="18" cy="14" r="3" fill="#7F8C8D"/><circle cx="46" cy="14" r="3" fill="#7F8C8D"/></svg>',
  'yo-yo': '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><path d="M32 6v10" stroke="#8E6E4E" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="38" r="17" fill="#E74C3C"/><circle cx="32" cy="38" r="12" fill="#F5B7B1"/><circle cx="32" cy="38" r="6" fill="#FFF"/><circle cx="32" cy="38" r="17" fill="none" stroke="#B03A2E" stroke-width="3"/></svg>',

  /* ---------- عربي: كلمات KG2 الناقصة ---------- */
  'عِنَب': '🍇',
  'نَحْلَة': '🐝',
  'نَمِر': '🐅',
  'أَخِي': '👦',
  'ظِلّ': '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="48" cy="14" r="8" fill="#F5B301"/><ellipse cx="26" cy="52" rx="17" ry="5" fill="#5B6B73" opacity=".55"/><circle cx="26" cy="24" r="6" fill="#243B34"/><path d="M26 31v12" stroke="#243B34" stroke-width="5" stroke-linecap="round"/><path d="M26 35l-7 6M26 35l7 6M26 43l-5 8M26 43l5 8" stroke="#243B34" stroke-width="4" stroke-linecap="round" fill="none"/></svg>',

  /* ---------- عربي: أدوات ومهارات يد (تمهيدي) + كلمات KG1 مواضع ---------- */
  'كورة': '⚽',
  'جزمة': '👟',
  'قلم': '✏️',
  'مسطرة': '📏',
  'مقص': '✂️',
  'سلم': '🪜',
  'مفتاح': '🔑',
  'صمغ': '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><rect x="22" y="10" width="20" height="12" rx="3" fill="#F39C12"/><rect x="18" y="20" width="28" height="30" rx="5" fill="#EDF3F6"/><rect x="18" y="20" width="28" height="30" rx="5" fill="none" stroke="#B7C6CF" stroke-width="2.5"/><rect x="23" y="28" width="18" height="9" rx="2" fill="#3B82F6"/><rect x="18" y="50" width="28" height="8" rx="3" fill="#F39C12"/><path d="M24 56h16" stroke="#B26A00" stroke-width="2.5" stroke-linecap="round"/></svg>'
};
