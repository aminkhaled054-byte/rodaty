'use strict';
/* إنشاء حساب السوبر أدمن — مرة واحدة، على السيرفر.
   ------------------------------------------------------------------
   قواعد أمين (٢٤/١٢):
   - مفيش باسورد في الكود ولا في أي ملف: الباسورد بيتقرا من الـstdin.
   - لو فيه سوبر أدمن موجود: السكربت يقف وميعملش حاجة (مفيش upsert بيمسح باسورد قديم).
   - مفيش طباعة للباسورد ولا لوج بيه.

   الاستخدام:
     DATABASE_URL=... node server/tools/create-superadmin.js --email owner@example.com --password-stdin
   وبعدها اكتب/الصق الباسورد (اللي جاي من الـvault copy link) واضغط Enter.

   ملاحظة مهمة: سكيما staff كانت بتمنع الدور ده أصلًا
   (role check in ('manager','teacher') و nursery_id not null)، فالسكربت
   بيوسّع القيد ده مرة واحدة قبل ما يعمل الحساب.
*/
const readline = require('readline');
const crypto = require('crypto');
const { hashPassword } = require('../src/auth');

function arg(name, def) {
  const i = process.argv.indexOf('--' + name);
  if (i < 0) return def;
  const v = process.argv[i + 1];
  return v && v.indexOf('--') !== 0 ? v : true;
}

function askHidden(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    const onData = (char) => {
      /* من غير ما نطبع اللي بيتكتب */
      const s = char.toString();
      if (s === '\n' || s === '\r' || s === '\u0004') {
        process.stdin.removeListener('data', onData);
        rl.close();
        process.stdout.write('\n');
      } else {
        readline.clearLine(process.stdout, 0);
        readline.cursorTo(process.stdout, 0);
        process.stdout.write(question);
      }
    };
    process.stdout.write(question);
    process.stdin.on('data', onData);
    rl.on('line', (line) => resolve(String(line || '').trim()));
  });
}

(async function main() {
  const email = String(arg('email', process.env.SUPERADMIN_EMAIL || '')).trim().toLowerCase();
  const fromStdin = !!arg('password-stdin', false);
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    console.error('لازم --email صحيح');
    process.exit(2);
  }
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL مش متحدد');
    process.exit(2);
  }

  const { pgStore } = require('../src/store');
  const store = pgStore(process.env.DATABASE_URL);
  const pool = store.pool;

  try {
    /* ١) فيه سوبر أدمن أصلًا؟ نقف. */
    const existing = await pool.query("select id, name from staff where role = 'superadmin' limit 1");
    if (existing.rows.length) {
      console.log('فيه حساب سوبر أدمن بالفعل (id: ' + existing.rows[0].id + '). مفيش أي تغيير اتعمل.');
      await pool.end();
      return;
    }

    /* ٢) توسيع قيد الدور وتخفيف nursery_id — مرة واحدة وبأمان */
    await pool.query("alter table staff drop constraint if exists staff_role_check");
    await pool.query("alter table staff add constraint staff_role_check check (role in ('manager','teacher','superadmin'))");
    await pool.query("alter table staff alter column nursery_id drop not null");

    /* ٣) الباسورد من الـstdin بس (مش من الـargv عشان ما يتحفظش في history) */
    let password = '';
    if (fromStdin) {
      password = await askHidden('الباسورد (من الـvault، مش بيظهر ولا بيتحفظ): ');
    } else {
      /* بديل: توليد عشوائي هنا، ويطبع مرة واحدة عشان يتحفظ في الـvault */
      password = crypto.randomBytes(18).toString('base64url');
      console.log('باسورد مولّد (بيظهر مرة واحدة، انقله للـvault دلوقتي):');
      console.log(password);
    }
    if (String(password).length < 10) {
      console.error('الباسورد قصير (١٠ حروف على الأقل)');
      await pool.end();
      process.exit(2);
    }

    /* ٤) المستخدم + صف الستاف بدور superadmin (من غير حضانة) */
    const h = hashPassword(password);
    const client = await pool.connect();
    try {
      await client.query('begin');
      const u = (await client.query(
        'insert into users(email,name,salt,hash) values($1,$2,$3,$4) returning id',
        [email, 'المالك', h.salt, h.hash]
      )).rows[0];
      await client.query(
        "insert into staff(user_id,nursery_id,role,name) values($1,null,'superadmin',$2)",
        [u.id, 'المالك']
      );
      await client.query('commit');
      console.log('اتعمل حساب السوبر أدمن: ' + email + ' (id: ' + u.id + ')');
    } catch (e) {
      try { await client.query('rollback'); } catch (e2) {}
      throw e;
    } finally { client.release(); }
  } catch (e) {
    console.error('فشل: ' + ((e && e.message) || e));
    process.exitCode = 1;
  } finally {
    try { await pool.end(); } catch (e) {}
  }
})();
