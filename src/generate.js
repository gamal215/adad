// ---------- مولّد التدريبات ----------
import { RULES, RULE_BY_ID } from './grammar.js';
import { NOUNS } from './bank.js';
import { compose, reasonShort, errorsFor, ma3dudVerdict, familyOf, numbersForLevel } from './engine.js';
import { makeRng } from './rng.js';

const TYPES = ['compose', 'choose', 'judge', 'correct', 'ma3dud'];
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
export const toArabicDigits = (n) => String(n).replace(/\d/g, (d) => AR_DIGITS[+d]);



function makeItem(rng, type, rules, level) {
  const nouns = rng.shuffle(NOUNS).slice(0, 8);
  // اختر عددًا ينتمي لأسرة مطلوبة ومستواها لا يتجاوز المستوى المطلوب
  const candidates = [];
  for (const noun of nouns) {
    for (const n of numbersForLevel(level)) {
      const fam = familyOf(n);
      if (rules.includes(fam) && RULE_BY_ID[fam].level <= level) candidates.push({ n, noun, fam });
    }
  }
  if (!candidates.length) return null;
  const { n, noun, fam } = rng.pick(candidates);
  const c = compose(n, noun);
  const famName = RULE_BY_ID[fam].name;
  const base = { fam, famName, level: RULE_BY_ID[fam].level, n, nounId: noun.id };
  const nAr = toArabicDigits(n);

  if (type === 'compose') {
    return { ...base, type, prompt: `اكتب العدد ${nAr} مع «${noun.s}» باللفظ والإعراب الصحيحين`, text: `${nAr} … ${noun.s}`, answer: c.text, reason: reasonShort(c) };
  }

  if (type === 'choose') {
    const errs = errorsFor(c, noun).map((e) => e.wrong);
    const options = rng.shuffle([c.text, ...errs].slice(0, 4));
    return { ...base, type, prompt: `ما العبارة الصحيحة للعدد ${nAr} مع «${noun.s}»؟`, text: `${nAr} + ${noun.s}`, choices: options, answer: options.indexOf(c.text), reason: reasonShort(c) };
  }

  if (type === 'judge') {
    const errs = errorsFor(c, noun);
    const useWrong = errs.length && rng.next() < 0.5;
    const shown = useWrong ? rng.pick(errs) : null;
    return {
      ...base, type,
      prompt: `هل هذه العبارة صحيحة للعدد ${nAr} مع «${noun.s}»؟`,
      text: shown ? shown.wrong : c.text,
      answer: shown ? 'خطأ' : 'صواب',
      reason: shown ? `${shown.why} الصواب: ${c.text}.` : `صحيحة: ${reasonShort(c)}`,
    };
  }

  if (type === 'correct') {
    const errs = errorsFor(c, noun);
    if (!errs.length) return null;
    const e = rng.pick(errs);
    return { ...base, type, prompt: `أصلح الخطأ في هذه العبارة (العدد ${nAr} مع «${noun.s}»)`, text: e.wrong, answer: c.text, reason: `${e.why} ${reasonShort(c)}` };
  }

  // ma3dud
  const v = ma3dudVerdict(n);
  const all = ['العدد صفة بعد المعدود', 'جمع مجرور بالإضافة', 'مفرد منصوب (تمييز)', 'مفرد مجرور بالإضافة'];
  return { ...base, type, prompt: `ما حكم المعدود مع العدد ${nAr}؟`, text: `${nAr} + ${noun.s}`, choices: all, answer: all.indexOf(v.verdict), reason: v.rule };
}

export function generate({ rules, type = 'mixed', count = 8, level = 3, seed = 1 } = {}) {
  const rng = makeRng(seed);
  const useRules = rules && rules.length ? rules : RULES.map((r) => r.id);
  const badRule = useRules.find((id) => !RULE_BY_ID[id]);
  if (badRule) throw new Error('قاعدة غير معروفة: ' + badRule);
  if (!TYPES.includes(type) && type !== 'mixed') throw new Error('نوع تدريب غير معروف: ' + type);
  if (!Number.isInteger(level) || level < 1 || level > 3) throw new Error('مستوى غير صحيح: ' + level);
  if (!Number.isInteger(count) || count < 1) throw new Error('عدد أسئلة غير صحيح');

  const items = [];
  let guard = 0;
  while (items.length < count && guard++ < count * 60) {
    const t = type === 'mixed' ? rng.pick(TYPES) : type;
    const it = makeItem(rng, t, useRules, level);
    if (it) items.push(it);
  }
  if (items.length < count) throw new Error('لم يستطع المولد ملء العدد المطلوب بهذه الأسر');
  return { seed, type, level, rules: useRules, items };
}

export function listBank() {
  return NOUNS.map((n) => ({ id: n.id, gender: n.g, singular: n.s, plural: n.p }));
}
