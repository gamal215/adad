// ---------- حزمة اختبارات «أعداد» ----------
import { compose, errorsFor, ma3dudVerdict, familyOf, numbersForLevel, ERROR_TYPE_LIST } from '../src/engine.js';
import { NOUNS, NOUN_BY_ID } from '../src/bank.js';
import { RULES, RULE_BY_ID } from '../src/grammar.js';
import { generate } from '../src/generate.js';

let pass = 0, fail = 0;
const ok = (cond, name) => { if (cond) pass++; else { fail++; console.error('✗', name); } };
const nfc = (s) => String(s).normalize('NFC');
const eq = (a, b, name) => ok(nfc(a) === nfc(b), `${name} — متوقع «${b}» لكن وُجد «${a}»`);

// 1) توقعات ذهبية مكتوبة يدويًا قبل التشغيل
const GOLD = [
  [1, 'kitab', 'كِتَابٌ وَاحِدٌ'], [1, 'sayyara', 'سَيَّارَةٌ وَاحِدَةٌ'],
  [2, 'kitab', 'كِتَابَانِ اِثْنَانِ'], [2, 'sayyara', 'سَيَّارَتَانِ اِثْنَتَانِ'],
  [3, 'kitab', 'ثَلَاثَةُ كُتُبٍ'], [3, 'bint', 'ثَلَاثُ بَنَاتٍ'],
  [4, 'tilmiz', 'أَرْبَعَةُ تَلَامِيذَ'], [5, 'daftar', 'خَمْسَةُ دَفَاتِرَ'],
  [6, 'sayyara', 'سِتُّ سَيَّارَاتٍ'], [7, 'bint', 'سَبْعُ بَنَاتٍ'],
  [8, 'kitab', 'ثَمَانِيَةُ كُتُبٍ'], [8, 'sayyara', 'ثَمَانِي سَيَّارَاتٍ'],
  [9, 'qalam', 'تِسْعَةُ أَقْلَامٍ'], [10, 'kitab', 'عَشَرَةُ كُتُبٍ'], [10, 'sayyara', 'عَشْرُ سَيَّارَاتٍ'],
  [3, 'mu3allim', 'ثَلَاثَةُ مُعَلِّمِينَ'],
  [11, 'rajul', 'أَحَدَ عَشَرَ رَجُلًا'], [11, 'bint', 'إِحْدَى عَشْرَةَ بِنْتًا'],
  [12, 'kitab', 'اِثْنَا عَشَرَ كِتَابًا'], [12, 'sayyara', 'اِثْنَتَا عَشْرَةَ سَيَّارَةً'],
  [13, 'kitab', 'ثَلَاثَةَ عَشَرَ كِتَابًا'], [13, 'sayyara', 'ثَلَاثَ عَشْرَةَ سَيَّارَةً'],
  [16, 'sayyara', 'سِتَّ عَشْرَةَ سَيَّارَةً'],
  [18, 'sayyara', 'ثَمَانِيَ عَشْرَةَ سَيَّارَةً'], [18, 'kitab', 'ثَمَانِيَةَ عَشَرَ كِتَابًا'],
  [20, 'kitab', 'عِشْرُونَ كِتَابًا'], [50, 'sayyara', 'خَمْسُونَ سَيَّارَةً'], [90, 'junayh', 'تِسْعُونَ جُنَيْهًا'],
  [21, 'kitab', 'وَاحِدٌ وَعِشْرُونَ كِتَابًا'], [21, 'sayyara', 'وَاحِدَةٌ وَعِشْرُونَ سَيَّارَةً'],
  [22, 'kitab', 'اِثْنَانِ وَعِشْرُونَ كِتَابًا'], [25, 'qalam', 'خَمْسَةٌ وَعِشْرُونَ قَلَمًا'],
  [33, 'sayyara', 'ثَلَاثٌ وَثَلَاثُونَ سَيَّارَةً'], [47, 'kitab', 'سَبْعَةٌ وَأَرْبَعُونَ كِتَابًا'],
  [99, 'sayyara', 'تِسْعٌ وَتِسْعُونَ سَيَّارَةً'],
  [100, 'kitab', 'مِائَةُ كِتَابٍ'], [100, 'madrasa', 'مِائَةُ مَدْرَسَةٍ'], [1000, 'sayyara', 'أَلْفُ سَيَّارَةٍ'],
  [14, 'tuffaha', 'أَرْبَعَ عَشْرَةَ تُفَّاحَةً'],
];
for (const [n, id, want] of GOLD) eq(compose(n, NOUN_BY_ID[id]).text, want, `تركيب ${n} مع ${id}`);

// 2) مسح شامل: كل اسم × كل عدد مدعوم — لا استثناء، وصورة المعدود الصحيحة موجودة
const ALL_N = numbersForLevel(3);
for (const noun of NOUNS) {
  for (const n of ALL_N) {
    let c;
    try { c = compose(n, noun); } catch (e) { fail++; console.error('✗ استثناء', noun.id, n, e.message); continue; }
    pass++;
    if (n >= 3 && n <= 10) ok(c.text.includes(noun.pj), `جمع مجرور ${noun.id} ${n}`);
    else if (n >= 11 && n <= 99) ok(c.text.includes(noun.st), `تمييز منصوب ${noun.id} ${n}`);
    else ok(c.text.includes(noun.sj) || c.text.includes(noun.sn) || c.text.includes(noun.d), `معدود ${noun.id} ${n}`);
    ok(c.steps.length >= 1, `سبب موجود ${noun.id} ${n}`);
  }
}

// 3) مولدات الخطأ: كل خطأ يختلف عن الصواب، وكل نوع خطأ يعمل في أسرته
let errCount = 0, errDiff = 0;
for (const noun of NOUNS) {
  for (const n of ALL_N) {
    const c = compose(n, noun);
    for (const e of errorsFor(c, noun)) {
      errCount++;
      if (e.wrong !== c.text) errDiff++;
      else console.error('✗ خطأ يطابق الصواب', noun.id, n, e.type);
    }
  }
}
ok(errCount > 0, 'وجود أخطاء مولدة');
eq(errDiff, errCount, 'كل الأخطاء المولدة تختلف عن الصواب');

// 4) حكم المعدود على الحدود
eq(ma3dudVerdict(1).verdict, 'العدد صفة بعد المعدود', 'حكم ١');
eq(ma3dudVerdict(2).verdict, 'العدد صفة بعد المعدود', 'حكم ٢');
eq(ma3dudVerdict(3).verdict, 'جمع مجرور بالإضافة', 'حكم ٣');
eq(ma3dudVerdict(10).verdict, 'جمع مجرور بالإضافة', 'حكم ١٠');
eq(ma3dudVerdict(11).verdict, 'مفرد منصوب (تمييز)', 'حكم ١١');
eq(ma3dudVerdict(99).verdict, 'مفرد منصوب (تمييز)', 'حكم ٩٩');
eq(ma3dudVerdict(100).verdict, 'مفرد مجرور بالإضافة', 'حكم ١٠٠');
eq(ma3dudVerdict(1000).verdict, 'مفرد مجرور بالإضافة', 'حكم ١٠٠٠');

// 5) الأسر
eq(familyOf(1), 'one-two', 'أسرة ١'); eq(familyOf(10), 'three-ten', 'أسرة ١٠');
eq(familyOf(11), 'eleven-twelve', 'أسرة ١١'); eq(familyOf(15), 'thirteen-nineteen', 'أسرة ١٥');
eq(familyOf(40), 'tens', 'أسرة ٤٠'); eq(familyOf(46), 'compound', 'أسرة ٤٦'); eq(familyOf(100), 'hundred-thousand', 'أسرة ١٠٠');
for (const r of RULES) ok(r.card && r.examples?.length >= 2, `بطاقة ${r.id}`);

// 6) المولد
{
  const a = generate({ type: 'mixed', count: 10, level: 3, seed: 42 });
  const b = generate({ type: 'mixed', count: 10, level: 3, seed: 42 });
  eq(JSON.stringify(a), JSON.stringify(b), 'البذرة نفسها تعطي الورقة نفسها');
  eq(a.items.length, 10, 'عدد الأسئلة');
  for (const it of a.items) {
    ok(it.prompt && it.reason && it.answer !== undefined, 'اكتمال السؤال');
    if (it.type === 'choose' || it.type === 'ma3dud') ok(it.choices[it.answer] !== undefined, 'مؤشر الإجابة صحيح');
    ok(RULE_BY_ID[it.fam], 'أسرة معروفة');
  }
  const l1 = generate({ type: 'mixed', count: 12, level: 1, seed: 5 });
  ok(l1.items.every((i) => ['one-two', 'three-ten'].includes(i.fam)), 'مستوى ١ يقتصر على أسرتيه');
  const l2 = generate({ type: 'mixed', count: 12, level: 2, seed: 5 });
  ok(l2.items.every((i) => RULE_BY_ID[i.fam].level <= 2), 'مستوى ٢ لا يتجاوز أسره');
  // تغطية كل أسرة عبر بذور كثيرة
  const seen = new Set();
  for (let s = 1; s <= 200; s++) for (const it of generate({ type: 'mixed', count: 6, level: 3, seed: s }).items) seen.add(it.fam);
  eq(seen.size, RULES.length, 'تغطية كل الأسر عبر ٢٠٠ بذرة');
  // judge: المفتاح يوافق المعروض
  for (let s = 1; s <= 50; s++) {
    for (const it of generate({ type: 'judge', count: 5, level: 3, seed: s }).items) {
      const c = compose(it.n, NOUN_BY_ID[it.nounId]);
      const correctShown = it.text === c.text;
      ok((it.answer === 'صواب') === correctShown, `judge متسق (${it.n},${it.nounId})`);
    }
  }
  let threw = 0;
  try { generate({ rules: ['xyz'] }); } catch { threw++; }
  try { generate({ type: 'xyz' }); } catch { threw++; }
  try { generate({ level: 9 }); } catch { threw++; }
  eq(threw, 3, 'المدخلات الفاسدة ترفض');
}

console.log(`نجح ${pass}، فشل ${fail}`);
process.exit(fail ? 1 : 0);
