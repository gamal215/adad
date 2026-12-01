// ---------- محرك تركيب العدد والمعدود ----------
import { ONES, THREE_TEN, ELEVEN, TWELVE, thirteenToNineteen, TENS, compoundOnes, HUNDRED, THOUSAND, MA3DUD_RULE, mascForm3_10 } from './grammar.js';

export function familyOf(n) {
  if (n <= 2) return 'one-two';
  if (n <= 10) return 'three-ten';
  if (n <= 12) return 'eleven-twelve';
  if (n <= 19) return 'thirteen-nineteen';
  if (n % 10 === 0 && n < 100) return 'tens';
  if (n < 100) return 'compound';
  return 'hundred-thousand';
}

const GNAME = { m: 'مذكر', f: 'مؤنث' };

// يركّب العبارة الصحيحة لعدد (1..1000 مدعوم: 1-99 و100 و1000) مع اسم من البنك
// ويعيد النص مع خطوات القاعدة مسبّبة
export function compose(n, noun) {
  const g = noun.g;
  const steps = [];
  let text = '';
  const fam = familyOf(n);

  if (n === 1) {
    text = `${noun.sn} ${ONES[1][g]}ٌ`;
    steps.push(`«${noun.s}» ${GNAME[g]}؛ والواحد صفة يطابق معدوده ويأتي بعده: ${ONES[1][g]}ٌ.`);
  } else if (n === 2) {
    text = `${noun.d} ${ONES[2][g] === 'اِثْنَان' ? 'اِثْنَانِ' : 'اِثْنَتَانِ'}`;
    steps.push(`المعدود مع اثنان مثنى: ${noun.d}؛ واثنان صفة يطابق: ${g === 'm' ? 'اِثْنَانِ' : 'اِثْنَتَانِ'}.`);
  } else if (n >= 3 && n <= 10) {
    const w = g === 'm' ? THREE_TEN[n].f : mascForm3_10(n);
    const why = g === 'm'
      ? `«${noun.s}» مذكر ← العدد بصورة التأنيث (بالتاء): ${w}`
      : `«${noun.s}» مؤنث ← العدد بصورة التذكير (بلا تاء): ${w}`;
    // ثَمَانِي لا يُحرَّك آخرها (الياء ساكنة قبلها كسرة)
    text = `${w}${w.endsWith('ي') ? '' : 'ُ'} ${noun.pj}`;
    steps.push(why + ' (المخالفة).');
    steps.push(`المعدود من ٣ إلى ١٠ جمع مجرور بالإضافة: ${noun.pj}.`);
  } else if (n === 11) {
    const w = ELEVEN[g];
    text = `${w} ${noun.st}`;
    steps.push(`أحد عشر يطابق المعدود في الجزأين: «${noun.s}» ${GNAME[g]} ← ${w}.`);
    steps.push(`المعدود من ١١ إلى ٩٩ مفرد منصوب (تمييز): ${noun.st}.`);
  } else if (n === 12) {
    const w = TWELVE[g];
    text = `${w} ${noun.st}`;
    steps.push(`اثنا عشر يطابق المعدود في الجزأين: «${noun.s}» ${GNAME[g]} ← ${w}.`);
    steps.push(`المعدود من ١١ إلى ٩٩ مفرد منصوب (تمييز): ${noun.st}.`);
  } else if (n >= 13 && n <= 19) {
    const ones = n - 10;
    const w = thirteenToNineteen(ones, g);
    text = `${w} ${noun.st}`;
    steps.push(`من ١٣ إلى ١٩: الجزء الأول يخالف («${noun.s}» ${GNAME[g]} ← ${w.split(' ')[0]}) والثاني يطابق (${w.split(' ')[1]}).`);
    steps.push(`المعدود مفرد منصوب: ${noun.st}.`);
  } else if (n >= 20 && n < 100 && n % 10 === 0) {
    text = `${TENS[n]} ${noun.st}`;
    steps.push(`العقود (٢٠–٩٠) صورتها واحدة مع المذكر والمؤنث: ${TENS[n]}.`);
    steps.push(`المعدود مفرد منصوب: ${noun.st}.`);
  } else if (n > 20 && n < 100) {
    const ones = n % 10;
    const tens = n - ones;
    const ow = compoundOnes(ones, g);
    text = `${ow} وَ${TENS[tens]} ${noun.st}`;
    if (ones <= 2) steps.push(`الواحد والاثنان في المركب يطابقان المعدود: «${noun.s}» ${GNAME[g]} ← ${ow}.`);
    else steps.push(`من ٣ إلى ٩ في المركب تخالف المعدود: «${noun.s}» ${GNAME[g]} ← ${ow}.`);
    steps.push(`العشرات ثابتة: ${TENS[tens]}؛ والمعدود مفرد منصوب: ${noun.st}.`);
  } else if (n === 100) {
    text = `${HUNDRED}ُ ${noun.sj}`;
    steps.push(`مائة لا تتغير بتغير المعدود، والمعدود مفرد مجرور بالإضافة: ${noun.sj}.`);
  } else if (n === 1000) {
    text = `${THOUSAND}ُ ${noun.sj}`;
    steps.push(`ألف لا تتغير بتغير المعدود، والمعدود مفرد مجرور بالإضافة: ${noun.sj}.`);
  } else {
    throw new Error('عدد غير مدعوم: ' + n);
  }

  return { n, noun: noun.id, family: fam, text, steps };
}

// سبب موجز بصيغة جملة واحدة (لمفتاح الأسئلة)
export function reasonShort(c) {
  return c.steps.join(' ');
}

// ---------- مولّدات الخطأ ----------
// كل نوع ينتج عبارة خاطئة معقولة مع بيان خطئها؛ ولا يجوز أن يطابق ناتجها الصواب.

export const ERROR_TYPES = {
  // قلب المخالفة في ٣-١٠: خَمْسُ كُتُبٍ
  flip_polarity(c, noun) {
    if (c.family !== 'three-ten') return null;
    const n = c.n;
    const w = noun.g === 'm' ? THREE_TEN[n].m : THREE_TEN[n].f;
    const wrong = `${w}ُ ${noun.pj}`;
    if (wrong === c.text) return null;
    return { wrong, why: `قلب المخالفة: «${noun.s}» ${GNAME[noun.g]}، فيلزم ${noun.g === 'm' ? 'صورة التأنيث (بالتاء)' : 'صورة التذكير (بلا تاء)'}.` };
  },
  // معدود ٣-١٠ مفرد بدل الجمع: خَمْسَةُ قَلَمٍ
  singular_with_3_10(c, noun) {
    if (c.family !== 'three-ten') return null;
    const w = noun.g === 'm' ? THREE_TEN[c.n].f : THREE_TEN[c.n].m;
    const wrong = `${w}ُ ${noun.sj}`;
    if (wrong === c.text) return null;
    return { wrong, why: `المعدود من ٣ إلى ١٠ جمع مجرور بالإضافة، لا مفرد: الصواب ${noun.pj}.` };
  },
  // معدود ١١-٩٩ جمع بدل المفرد: عِشْرُونَ كُتُبًا
  plural_with_11_99(c, noun) {
    if (!['eleven-twelve', 'thirteen-nineteen', 'tens', 'compound'].includes(c.family)) return null;
    const wrong = c.text.replace(noun.st, noun.pj.endsWith('َ') ? noun.p : noun.pj.replace(/ٍ$/, 'ًا'));
    if (wrong === c.text) return null;
    return { wrong, why: `المعدود من ١١ إلى ٩٩ مفرد منصوب، لا جمع: الصواب ${noun.st}.` };
  },
  // مخالفة في ١١: إِحْدَى عَشْرَ كِتَابًا
  polarity_in_11(c, noun) {
    if (c.family !== 'eleven-twelve' || c.n !== 11) return null;
    const w = noun.g === 'm' ? 'إِحْدَى عَشْرَ' : 'أَحَدَ عَشْرَةَ';
    const wrong = `${w} ${noun.st}`;
    if (wrong === c.text) return null;
    return { wrong, why: `أحد عشر يطابق المعدود في الجزأين، لا يخالف: «${noun.s}» ${GNAME[noun.g]} ← ${ELEVEN[noun.g]}.` };
  },
  // مخالفة الجزءين في ١٣-١٩: ثَلَاثَ عَشْرَ كِتَابًا
  flip_both_13_19(c, noun) {
    if (c.family !== 'thirteen-nineteen') return null;
    const ones = c.n - 10;
    const first = noun.g === 'm' ? THREE_TEN[ones].m + 'َ' : THREE_TEN[ones].f + 'َ';
    const second = noun.g === 'm' ? 'عَشْرَةَ' : 'عَشَرَ';
    const wrong = `${first} ${second} ${noun.st}`;
    if (wrong === c.text) return null;
    return { wrong, why: `من ١٣ إلى ١٩ الجزء الأول يخالف والثاني يطابق، وهذا العكس.` };
  },
  // الواحد متقدمًا: وَاحِد كِتَاب
  one_before(c, noun) {
    if (c.n !== 1) return null;
    const wrong = `${ONES[1][noun.g]} ${noun.s}`;
    if (wrong === c.text) return null;
    return { wrong, why: 'الواحد صفة يأتي بعد معدوده ويطابقه، لا يتقدمه.' };
  },
  // معدود المائة جمع: مِائَةُ كُتُبٍ
  plural_with_100(c, noun) {
    if (c.family !== 'hundred-thousand') return null;
    const wrong = `${c.n === 100 ? HUNDRED : THOUSAND}ُ ${noun.pj}`;
    if (wrong === c.text) return null;
    return { wrong, why: `المعدود مع المائة والألف مفرد مجرور، لا جمع: الصواب ${noun.sj}.` };
  },
};

export const ERROR_TYPE_LIST = Object.keys(ERROR_TYPES);

// يبني كل الأخطاء الممكنة لعبارة ما (للمشتتات وأسئلة الأصلح)
export function errorsFor(c, noun) {
  const out = [];
  for (const [type, fn] of Object.entries(ERROR_TYPES)) {
    const e = fn(c, noun);
    if (e) out.push({ type, ...e });
  }
  return out;
}

// حكم المعدود لعدد ما (لأسئلة «بِمَ أُعرب المعدود؟»)
export function ma3dudVerdict(n) {
  if (n <= 2) return { verdict: 'العدد صفة بعد المعدود', rule: MA3DUD_RULE.ONE_TWO };
  if (n <= 10) return { verdict: 'جمع مجرور بالإضافة', rule: MA3DUD_RULE.THREE_TEN };
  if (n <= 99) return { verdict: 'مفرد منصوب (تمييز)', rule: MA3DUD_RULE.ELEVEN_99 };
  return { verdict: 'مفرد مجرور بالإضافة', rule: MA3DUD_RULE.HUNDRED_THOUSAND };
}

// الأعداد المتاحة لكل مستوى
export function numbersForLevel(level) {
  const one_ten = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const to_tens = [...one_ten, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 30, 40, 50, 60, 70, 80, 90];
  const compounds = [21, 22, 25, 33, 47, 58, 64, 76, 84, 99];
  if (level === 1) return one_ten;
  if (level === 2) return to_tens;
  return [...to_tens, ...compounds, 100, 1000];
}
