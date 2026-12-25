import type { KatakanaGroupId } from "./katakana";
import { KATAKANA_KANA } from "./katakana";
import type { VisualGroupId } from "./visualGroups";

export { KATAKANA_KANA };

export type KanaSet = "basic" | "dakuten" | "combo" | "katakana";

export interface KanaConfusable {
  char: string;
  diff: string;
}

export interface KanaEntry {
  char: string;
  romaji: string;
  aliases: string[];
  set: KanaSet;
  groupId?: VisualGroupId;
  katakanaGroupId?: KatakanaGroupId;
  mnemonic: string;
  confusables?: KanaConfusable[];
}

export const BASIC_KANA: readonly KanaEntry[] = [
  // 1. Crossed loops: あ お ぬ め
  {
    char: "あ",
    romaji: "a",
    aliases: [],
    set: "basic",
    groupId: "crossed-loops",
    mnemonic: "An antenna wearing a hat over a sweeping round 'a' belly.",
    confusables: [
      { char: "お", diff: "あ has a clean crossbar on top and no floating dot on the right." },
      { char: "ぬ", diff: "あ starts with a horizontal top bar instead of two slanted loops." },
    ],
  },
  {
    char: "お",
    romaji: "o",
    aliases: [],
    set: "basic",
    groupId: "crossed-loops",
    mnemonic: "A golf tee hit into an 'O' with a little flying ball dot to the right.",
    confusables: [
      { char: "あ", diff: "お has a floating dot on the upper right and loops smoothly out of one stem." },
    ],
  },
  {
    char: "ぬ",
    romaji: "nu",
    aliases: [],
    set: "basic",
    groupId: "crossed-loops",
    mnemonic: "Swirled chopsticks picking up a noodle that ends in a knotted loop.",
    confusables: [
      { char: "め", diff: "ぬ finishes with a small knotted loop at the bottom-right tail." },
      { char: "ね", diff: "ぬ tilts diagonally with no straight vertical pole on the left." },
    ],
  },
  {
    char: "め",
    romaji: "me",
    aliases: [],
    set: "basic",
    groupId: "crossed-loops",
    mnemonic: "An open almond eye drawn with two crossing lines — no extra loop tail.",
    confusables: [
      { char: "ぬ", diff: "め ends smoothly in an open sweep, with zero loop knot at the tip." },
      { char: "あ", diff: "め has no horizontal cap across the top." },
    ],
  },

  // 2. Tall stem + right leg: ね れ わ
  {
    char: "ね",
    romaji: "ne",
    aliases: [],
    set: "basic",
    groupId: "right-leg",
    mnemonic: "A curled snail shell resting beside a tall garden pole ('ne' = snail).",
    confusables: [
      { char: "れ", diff: "ね tucks its bottom-right tip into a tight loop; れ flicks outward." },
      { char: "わ", diff: "ね adds a knotted loop at the bottom right; わ curves smoothly in." },
    ],
  },
  {
    char: "れ",
    romaji: "re",
    aliases: [],
    set: "basic",
    groupId: "right-leg",
    mnemonic: "A runner leaping over a pole, trailing leg kicked out to the right ('re').",
    confusables: [
      { char: "ね", diff: "れ kicks its tail straight out right instead of curling a loop." },
      { char: "わ", diff: "れ flares outward at the bottom; わ sweeps inward like a circle." },
    ],
  },
  {
    char: "わ",
    romaji: "wa",
    aliases: [],
    set: "basic",
    groupId: "right-leg",
    mnemonic: "A tall wand leaning next to a wide round wasp belly ('wa').",
    confusables: [
      { char: "れ", diff: "わ bends back inward cleanly without kicking out." },
      { char: "ね", diff: "わ has an open bottom arc with no extra snail loop." },
    ],
  },

  // 3. Cross-bar + bottom loop: は ほ ま よ
  {
    char: "は",
    romaji: "ha",
    aliases: [],
    set: "basic",
    groupId: "crossbar-loop",
    mnemonic: "A grinning 'H' with a looped 'a' tail — 'ha ha!'",
    confusables: [
      { char: "ほ", diff: "は has only ONE top horizontal bar on the right side." },
      { char: "ま", diff: "は has a vertical stem on the left; ま has two bars crossing a center stem." },
    ],
  },
  {
    char: "ほ",
    romaji: "ho",
    aliases: [],
    set: "basic",
    groupId: "crossbar-loop",
    mnemonic: "A two-story hotel sign standing next to a tall pole ('ho').",
    confusables: [
      { char: "は", diff: "ほ has TWO horizontal bars stacked on the right side." },
      { char: "ま", diff: "ほ keeps its separate left vertical pole and caps the top bar cleanly." },
    ],
  },
  {
    char: "ま",
    romaji: "ma",
    aliases: [],
    set: "basic",
    groupId: "crossbar-loop",
    mnemonic: "A sailboat mast with two wide crossbars tied to a looping anchor ('ma').",
    confusables: [
      { char: "ほ", diff: "ま has no separate left pole — both bars cross straight through the center." },
      { char: "よ", diff: "ま has TWO horizontal bars; よ has just one stubby bar on the right." },
    ],
  },
  {
    char: "よ",
    romaji: "yo",
    aliases: [],
    set: "basic",
    groupId: "crossbar-loop",
    mnemonic: "A yo-yo dangling straight down from one finger extending right ('yo').",
    confusables: [
      { char: "ま", diff: "よ has only ONE short bar pointing right, never crossing the stem." },
      { char: "な", diff: "よ is minimalist: one right arm + one bottom loop." },
    ],
  },

  // 4. Curled tails: る ろ そ
  {
    char: "る",
    romaji: "ru",
    aliases: [],
    set: "basic",
    groupId: "curled-tails",
    mnemonic: "A fancy '3' gripping a ruby loop in its curled tail ('ru').",
    confusables: [
      { char: "ろ", diff: "る closes its bottom tail into a neat round loop." },
      { char: "そ", diff: "る swoops smoothly from a top bar into a closed bottom knot." },
    ],
  },
  {
    char: "ろ",
    romaji: "ro",
    aliases: [],
    set: "basic",
    groupId: "curled-tails",
    mnemonic: "The same '3' shape, leaving an open road with no ruby loop ('ro').",
    confusables: [
      { char: "る", diff: "ろ stops with an open bottom curve — no closed loop at the end." },
      { char: "そ", diff: "ろ starts with a bold top hook sloping straight into one smooth curve." },
    ],
  },
  {
    char: "そ",
    romaji: "so",
    aliases: [],
    set: "basic",
    groupId: "curled-tails",
    mnemonic: "A Z-shaped seam stitched neatly down into a C-curve ('so' = sew).",
    confusables: [
      { char: "ろ", diff: "そ zigzags sharply across the top before dropping into its open C-bowl." },
      { char: "る", diff: "そ has a sharp top zigzag and never closes into a bottom loop." },
    ],
  },

  // 5. Mirror curves: さ き ち ら
  {
    char: "さ",
    romaji: "sa",
    aliases: [],
    set: "basic",
    groupId: "mirror-curves",
    mnemonic: "A single-rung samurai sword handle curving into a bowl ('sa').",
    confusables: [
      { char: "き", diff: "さ has only ONE horizontal bar across the slanted stem." },
      { char: "ち", diff: "さ opens its bottom curve to the LEFT (chī opens right)." },
    ],
  },
  {
    char: "き",
    romaji: "ki",
    aliases: [],
    set: "basic",
    groupId: "mirror-curves",
    mnemonic: "An old brass key with TWO teeth cutting across the shaft ('ki').",
    confusables: [
      { char: "さ", diff: "き has TWO parallel crossbars instead of one." },
      { char: "ち", diff: "き has two bars and opens to the left." },
    ],
  },
  {
    char: "ち",
    romaji: "chi",
    aliases: ["ti"],
    set: "basic",
    groupId: "mirror-curves",
    mnemonic: "A cheerful number '5' smiling out to the right ('chi' = cheerleader 5).",
    confusables: [
      { char: "さ", diff: "ち mirrors さ — its round belly faces RIGHT like the digit 5." },
      { char: "ら", diff: "ち connects its top crossbar right into the curved body." },
    ],
  },
  {
    char: "ら",
    romaji: "ra",
    aliases: [],
    set: "basic",
    groupId: "mirror-curves",
    mnemonic: "A rabbit hopping past with one floating ear above its round back ('ra').",
    confusables: [
      { char: "ち", diff: "ら disconnects its top short flick from the vertical stroke." },
      { char: "う", diff: "ら has a sharp corner bending into a deep rightward curve." },
    ],
  },

  // 6. Stem + round belly: す む ゆ の
  {
    char: "す",
    romaji: "su",
    aliases: [],
    set: "basic",
    groupId: "round-belly",
    mnemonic: "A water droplet swinging down in a loop straight from a crossbar ('su').",
    confusables: [
      { char: "む", diff: "す drops straight down at the tail with no right hook or dot." },
      { char: "ゆ", diff: "す keeps its crossbar high above a small tight central loop." },
    ],
  },
  {
    char: "む",
    romaji: "mu",
    aliases: [],
    set: "basic",
    groupId: "round-belly",
    mnemonic: "A smiling cow's snout curling upward with a tiny floating ear dot ('mu').",
    confusables: [
      { char: "す", diff: "む sweeps its tail out right into an upward hook plus a floating dot." },
    ],
  },
  {
    char: "ゆ",
    romaji: "yu",
    aliases: [],
    set: "basic",
    groupId: "round-belly",
    mnemonic: "A plump goldfish swimming through a vertical skewer ('yu').",
    confusables: [
      { char: "の", diff: "ゆ adds a bold vertical line slicing right down through the swirl." },
      { char: "ぬ", diff: "ゆ stands upright on a single left post with a clean wide loop." },
    ],
  },
  {
    char: "の",
    romaji: "no",
    aliases: [],
    set: "basic",
    groupId: "round-belly",
    mnemonic: "A classic round 'no' traffic-sign swirl drawn in one unbroken breath.",
    confusables: [
      { char: "ぬ", diff: "の is one smooth swirl with no extra diagonal loop tail." },
      { char: "ゆ", diff: "の has no vertical skewer cutting through the middle." },
    ],
  },

  // 7. Twin strokes: い り こ に
  {
    char: "い",
    romaji: "i",
    aliases: [],
    set: "basic",
    groupId: "twin-strokes",
    mnemonic: "Two parallel eels swimming upright side by side ('i' = ee).",
    confusables: [
      { char: "り", diff: "い has a shorter, hooked left stroke and a compact right stroke." },
      { char: "こ", diff: "い stands vertically; こ lies flat horizontally." },
    ],
  },
  {
    char: "り",
    romaji: "ri",
    aliases: [],
    set: "basic",
    groupId: "twin-strokes",
    mnemonic: "Two tall reed stalks bending gently downward ('ri' = reed).",
    confusables: [
      { char: "い", diff: "り stretches its right stroke much lower and curves gracefully left." },
    ],
  },
  {
    char: "こ",
    romaji: "ko",
    aliases: [],
    set: "basic",
    groupId: "twin-strokes",
    mnemonic: "Two parallel coins stacked on edge ('ko' = coin).",
    confusables: [
      { char: "に", diff: "こ is bare horizontal twins with no vertical pole on the left." },
      { char: "い", diff: "こ stacks horizontally; い stands vertically." },
    ],
  },
  {
    char: "に",
    romaji: "ni",
    aliases: [],
    set: "basic",
    groupId: "twin-strokes",
    mnemonic: "A vertical needle standing beside two small horizontal stitches ('ni').",
    confusables: [
      { char: "こ", diff: "に puts a tall vertical stroke right in front of こ." },
      { char: "た", diff: "に has two separate arcs on the right and no horizontal bar on the pole." },
    ],
  },

  // 8. Simple hooks & bends: し つ く へ て
  {
    char: "し",
    romaji: "shi",
    aliases: ["si"],
    set: "basic",
    groupId: "simple-hooks",
    mnemonic: "A smooth curved fishhook catching a fish — 'shi!'",
    confusables: [
      { char: "つ", diff: "し starts high going DOWN then curves up; つ arches high going RIGHT." },
      { char: "て", diff: "し has no flat top bar." },
    ],
  },
  {
    char: "つ",
    romaji: "tsu",
    aliases: ["tu"],
    set: "basic",
    groupId: "simple-hooks",
    mnemonic: "A curling ocean tsunami wave rushing to the right ('tsu').",
    confusables: [
      { char: "し", diff: "つ arches UP across the top and drops downward, opposite of し." },
      { char: "く", diff: "つ is rounded smoothly; く has a sharp pointed elbow." },
    ],
  },
  {
    char: "く",
    romaji: "ku",
    aliases: [],
    set: "basic",
    groupId: "simple-hooks",
    mnemonic: "A cuckoo bird's sharp open beak facing right ('ku').",
    confusables: [
      { char: "へ", diff: "く points sharply LEFT; へ points UP like a roof." },
      { char: "つ", diff: "く has a crisp angle corner instead of a round wave." },
    ],
  },
  {
    char: "へ",
    romaji: "he",
    aliases: [],
    set: "basic",
    groupId: "simple-hooks",
    mnemonic: "A simple tent peak pointing straight toward heaven ('he').",
    confusables: [
      { char: "く", diff: "へ points UP like a mountain ridge; く points LEFT." },
    ],
  },
  {
    char: "て",
    romaji: "te",
    aliases: [],
    set: "basic",
    groupId: "simple-hooks",
    mnemonic: "A flat tabletop with a rounded hanging leg shaped like a 'T' ('te').",
    confusables: [
      { char: "と", diff: "て has no short extra tick poking into the top of the curve." },
      { char: "し", diff: "て begins with a crisp horizontal bar across the top." },
    ],
  },

  // 9. Top cap / hat: う え と
  {
    char: "う",
    romaji: "u",
    aliases: [],
    set: "basic",
    groupId: "top-cap",
    mnemonic: "A tiny floating hat hovering above a smooth curving 'U' side-ear.",
    confusables: [
      { char: "ら", diff: "う curves smoothly without a sharp vertical drop corner." },
      { char: "え", diff: "う is one simple arc under the dash — no zigzag inside." },
    ],
  },
  {
    char: "え",
    romaji: "e",
    aliases: [],
    set: "basic",
    groupId: "top-cap",
    mnemonic: "An energetic ninja gliding under a headband dash ('e').",
    confusables: [
      { char: "う", diff: "え adds an internal Z-shaped step under the top dash." },
      { char: "ん", diff: "え sits under a floating top dash and angles horizontally." },
    ],
  },
  {
    char: "と",
    romaji: "to",
    aliases: [],
    set: "basic",
    groupId: "top-cap",
    mnemonic: "A little toe with a tiny splinter stuck into the top curve ('to').",
    confusables: [
      { char: "て", diff: "と has a short slanted thorn entering from the top left." },
    ],
  },

  // 10. Slash + side stroke: か や け せ
  {
    char: "か",
    romaji: "ka",
    aliases: [],
    set: "basic",
    groupId: "slash-side",
    mnemonic: "A katana slicing a curved loop with a spark flying off to the right ('ka').",
    confusables: [
      { char: "や", diff: "か has a tall straight slanted cut through its loop; や has a rounder top." },
      { char: "け", diff: "か wraps its left loop fully around the diagonal blade." },
    ],
  },
  {
    char: "や",
    romaji: "ya",
    aliases: [],
    set: "basic",
    groupId: "slash-side",
    mnemonic: "A shaggy yak's head with two little horn ticks on top ('ya').",
    confusables: [
      { char: "か", diff: "や sweeps wide left-to-right across the top instead of a sharp corner hook." },
    ],
  },
  {
    char: "け",
    romaji: "ke",
    aliases: [],
    set: "basic",
    groupId: "slash-side",
    mnemonic: "A round wooden keg held together by a straight left stave ('ke').",
    confusables: [
      { char: "は", diff: "け ends its right stroke in a simple flick — no bottom loop." },
      { char: "せ", diff: "け sweeps downward on the left instead of wrapping a flat bottom." },
    ],
  },
  {
    char: "せ",
    romaji: "se",
    aliases: [],
    set: "basic",
    groupId: "slash-side",
    mnemonic: "A calm seated face with one long horizontal line across the mouth ('se').",
    confusables: [
      { char: "け", diff: "せ wraps its left line flat along the bottom like a bowl." },
      { char: "さ", diff: "せ has a distinct extra vertical tooth poking down on the right." },
    ],
  },

  // 11. Crossed frames: た な も を
  {
    char: "た",
    romaji: "ta",
    aliases: [],
    set: "basic",
    groupId: "crossed-frames",
    mnemonic: "Literally spells 't' + 'a' (using a tiny こ on the right) — 'ta!'",
    confusables: [
      { char: "な", diff: "た keeps its right side as two clean horizontal bars (no knotted loop)." },
      { char: "に", diff: "た crosses the left stem horizontally like a 't'." },
    ],
  },
  {
    char: "な",
    romaji: "na",
    aliases: [],
    set: "basic",
    groupId: "crossed-frames",
    mnemonic: "A knotted ribbon hanging beside a tall 't' cross ('na' = knot).",
    confusables: [
      { char: "た", diff: "な replaces the lower right bar with a knotted loop and a floating dash." },
      { char: "よ", diff: "な adds a distinct crossed 't' on the upper left." },
    ],
  },
  {
    char: "も",
    romaji: "mo",
    aliases: [],
    set: "basic",
    groupId: "crossed-frames",
    mnemonic: "Two worms skewered on a fishing hook to catch more fish ('mo').",
    confusables: [
      { char: "し", diff: "も slashes TWO horizontal bars right across the fishhook." },
      { char: "ま", diff: "も curves cleanly upward with no bottom loop knot." },
    ],
  },
  {
    char: "を",
    romaji: "wo",
    aliases: ["o"],
    set: "basic",
    groupId: "crossed-frames",
    mnemonic: "A surfer stepping onto a curved wave — 'woah!'",
    confusables: [
      { char: "ち", diff: "を steps down-right into a wide C-bowl with a cross cut on top." },
      { char: "な", diff: "を has no looped knot tail on the right side." },
    ],
  },

  // 12. Distinctive solos: ひ ふ み ん
  {
    char: "ひ",
    romaji: "hi",
    aliases: [],
    set: "basic",
    groupId: "distinctive-solos",
    mnemonic: "A big beaming smiley face laughing 'hee hee!'",
    confusables: [
      { char: "て", diff: "ひ forms a deep rounded U-smile tucked between two shoulders." },
    ],
  },
  {
    char: "ふ",
    romaji: "fu",
    aliases: ["hu"],
    set: "basic",
    groupId: "distinctive-solos",
    mnemonic: "Mount Fuji's snowy peak flanked by two soft cloud puffs ('fu').",
    confusables: [
      { char: "う", diff: "ふ sits symmetrically between two side strokes like a mountain." },
    ],
  },
  {
    char: "み",
    romaji: "mi",
    aliases: [],
    set: "basic",
    groupId: "distinctive-solos",
    mnemonic: "Cursive digits '2' and '1' tangled together — 'me' turning 21 ('mi').",
    confusables: [
      { char: "ぬ", diff: "み starts like a flat '2' with a straight diagonal slash on the right." },
    ],
  },
  {
    char: "ん",
    romaji: "n",
    aliases: ["nn"],
    set: "basic",
    groupId: "distinctive-solos",
    mnemonic: "Looks just like a cursive lowercase 'n' with a long tail.",
    confusables: [
      { char: "え", diff: "ん has no floating dash above and flows directly like an 'n'." },
    ],
  },
] as const;

export const DAKUTEN_KANA: readonly KanaEntry[] = [
  { char: "が", romaji: "ga", aliases: [], set: "dakuten", mnemonic: "か (ka) voiced with two ticks becomes 'ga'." },
  { char: "ぎ", romaji: "gi", aliases: [], set: "dakuten", mnemonic: "き (ki) voiced with two ticks becomes 'gi'." },
  { char: "ぐ", romaji: "gu", aliases: [], set: "dakuten", mnemonic: "く (ku) voiced with two ticks becomes 'gu'." },
  { char: "げ", romaji: "ge", aliases: [], set: "dakuten", mnemonic: "け (ke) voiced with two ticks becomes 'ge'." },
  { char: "ご", romaji: "go", aliases: [], set: "dakuten", mnemonic: "こ (ko) voiced with two ticks becomes 'go'." },

  { char: "ざ", romaji: "za", aliases: [], set: "dakuten", mnemonic: "さ (sa) voiced with two ticks becomes 'za'." },
  { char: "じ", romaji: "ji", aliases: ["zi"], set: "dakuten", mnemonic: "し (shi) voiced becomes 'ji' (or 'zi')." },
  { char: "ず", romaji: "zu", aliases: [], set: "dakuten", mnemonic: "す (su) voiced with two ticks becomes 'zu'." },
  { char: "ぜ", romaji: "ze", aliases: [], set: "dakuten", mnemonic: "せ (se) voiced with two ticks becomes 'ze'." },
  { char: "ぞ", romaji: "zo", aliases: [], set: "dakuten", mnemonic: "そ (so) voiced with two ticks becomes 'zo'." },

  { char: "だ", romaji: "da", aliases: [], set: "dakuten", mnemonic: "た (ta) voiced with two ticks becomes 'da'." },
  { char: "ぢ", romaji: "ji", aliases: ["di", "zi"], set: "dakuten", mnemonic: "ち (chi) voiced — usually 'ji', also 'di'." },
  { char: "づ", romaji: "zu", aliases: ["du"], set: "dakuten", mnemonic: "つ (tsu) voiced — usually 'zu', also 'du'." },
  { char: "で", romaji: "de", aliases: [], set: "dakuten", mnemonic: "て (te) voiced with two ticks becomes 'de'." },
  { char: "ど", romaji: "do", aliases: [], set: "dakuten", mnemonic: "と (to) voiced with two ticks becomes 'do'." },

  { char: "ば", romaji: "ba", aliases: [], set: "dakuten", mnemonic: "は (ha) voiced with two ticks becomes 'ba'." },
  { char: "び", romaji: "bi", aliases: [], set: "dakuten", mnemonic: "ひ (hi) voiced with two ticks becomes 'bi'." },
  { char: "ぶ", romaji: "bu", aliases: [], set: "dakuten", mnemonic: "ふ (fu) voiced with two ticks becomes 'bu'." },
  { char: "べ", romaji: "be", aliases: [], set: "dakuten", mnemonic: "へ (he) voiced with two ticks becomes 'be'." },
  { char: "ぼ", romaji: "bo", aliases: [], set: "dakuten", mnemonic: "ほ (ho) voiced with two ticks becomes 'bo'." },

  { char: "ぱ", romaji: "pa", aliases: [], set: "dakuten", mnemonic: "は (ha) with a round pop circle becomes 'pa'." },
  { char: "ぴ", romaji: "pi", aliases: [], set: "dakuten", mnemonic: "ひ (hi) with a round pop circle becomes 'pi'." },
  { char: "ぷ", romaji: "pu", aliases: [], set: "dakuten", mnemonic: "ふ (fu) with a round pop circle becomes 'pu'." },
  { char: "ぺ", romaji: "pe", aliases: [], set: "dakuten", mnemonic: "へ (he) with a round pop circle becomes 'pe'." },
  { char: "ぽ", romaji: "po", aliases: [], set: "dakuten", mnemonic: "ほ (ho) with a round pop circle becomes 'po'." },
] as const;

export const COMBO_KANA: readonly KanaEntry[] = [
  { char: "きゃ", romaji: "kya", aliases: [], set: "combo", mnemonic: "き + small や blends into 'kya'." },
  { char: "きゅ", romaji: "kyu", aliases: [], set: "combo", mnemonic: "き + small ゆ blends into 'kyu'." },
  { char: "きょ", romaji: "kyo", aliases: [], set: "combo", mnemonic: "き + small よ blends into 'kyo'." },

  { char: "しゃ", romaji: "sha", aliases: ["sya"], set: "combo", mnemonic: "し + small や blends into 'sha' (or 'sya')." },
  { char: "しゅ", romaji: "shu", aliases: ["syu"], set: "combo", mnemonic: "し + small ゆ blends into 'shu' (or 'syu')." },
  { char: "しょ", romaji: "sho", aliases: ["syo"], set: "combo", mnemonic: "し + small よ blends into 'sho' (or 'syo')." },

  { char: "ちゃ", romaji: "cha", aliases: ["tya", "cya"], set: "combo", mnemonic: "ち + small や blends into 'cha'." },
  { char: "ちゅ", romaji: "chu", aliases: ["tyu", "cyu"], set: "combo", mnemonic: "ち + small ゆ blends into 'chu'." },
  { char: "ちょ", romaji: "cho", aliases: ["tyo", "cyo"], set: "combo", mnemonic: "ち + small よ blends into 'cho'." },

  { char: "にゃ", romaji: "nya", aliases: [], set: "combo", mnemonic: "に + small や blends into 'nya'." },
  { char: "にゅ", romaji: "nyu", aliases: [], set: "combo", mnemonic: "に + small ゆ blends into 'nyu'." },
  { char: "にょ", romaji: "nyo", aliases: [], set: "combo", mnemonic: "に + small よ blends into 'nyo'." },

  { char: "ひゃ", romaji: "hya", aliases: [], set: "combo", mnemonic: "ひ + small や blends into 'hya'." },
  { char: "ひゅ", romaji: "hyu", aliases: [], set: "combo", mnemonic: "ひ + small ゆ blends into 'hyu'." },
  { char: "ひょ", romaji: "hyo", aliases: [], set: "combo", mnemonic: "ひ + small よ blends into 'hyo'." },

  { char: "みゃ", romaji: "mya", aliases: [], set: "combo", mnemonic: "み + small や blends into 'mya'." },
  { char: "みゅ", romaji: "myu", aliases: [], set: "combo", mnemonic: "み + small ゆ blends into 'myu'." },
  { char: "みょ", romaji: "myo", aliases: [], set: "combo", mnemonic: "み + small よ blends into 'myo'." },

  { char: "りゃ", romaji: "rya", aliases: [], set: "combo", mnemonic: "り + small や blends into 'rya'." },
  { char: "りゅ", romaji: "ryu", aliases: [], set: "combo", mnemonic: "り + small ゆ blends into 'ryu'." },
  { char: "りょ", romaji: "ryo", aliases: [], set: "combo", mnemonic: "り + small よ blends into 'ryo'." },

  { char: "ぎゃ", romaji: "gya", aliases: [], set: "combo", mnemonic: "ぎ + small や blends into 'gya'." },
  { char: "ぎゅ", romaji: "gyu", aliases: [], set: "combo", mnemonic: "ぎ + small ゆ blends into 'gyu'." },
  { char: "ぎょ", romaji: "gyo", aliases: [], set: "combo", mnemonic: "ぎ + small よ blends into 'gyo'." },

  { char: "じゃ", romaji: "ja", aliases: ["jya", "zya"], set: "combo", mnemonic: "じ + small や blends into 'ja'." },
  { char: "じゅ", romaji: "ju", aliases: ["jyu", "zyu"], set: "combo", mnemonic: "じ + small ゆ blends into 'ju'." },
  { char: "じょ", romaji: "jo", aliases: ["jyo", "zyo"], set: "combo", mnemonic: "じ + small よ blends into 'jo'." },

  { char: "びゃ", romaji: "bya", aliases: [], set: "combo", mnemonic: "び + small や blends into 'bya'." },
  { char: "びゅ", romaji: "byu", aliases: [], set: "combo", mnemonic: "び + small ゆ blends into 'byu'." },
  { char: "びょ", romaji: "byo", aliases: [], set: "combo", mnemonic: "び + small よ blends into 'byo'." },

  { char: "ぴゃ", romaji: "pya", aliases: [], set: "combo", mnemonic: "ぴ + small や blends into 'pya'." },
  { char: "ぴゅ", romaji: "pyu", aliases: [], set: "combo", mnemonic: "ぴ + small ゆ blends into 'pyu'." },
  { char: "ぴょ", romaji: "pyo", aliases: [], set: "combo", mnemonic: "ぴ + small よ blends into 'pyo'." },
] as const;

export const ALL_KANA: readonly KanaEntry[] = [
  ...BASIC_KANA,
  ...DAKUTEN_KANA,
  ...COMBO_KANA,
  ...KATAKANA_KANA,
];

export const KANA_BY_CHAR: ReadonlyMap<string, KanaEntry> = new Map(
  ALL_KANA.map((entry) => [entry.char, entry]),
);

export function getKanaForSet(set: KanaSet): readonly KanaEntry[] {
  if (set === "dakuten") return DAKUTEN_KANA;
  if (set === "combo") return COMBO_KANA;
  if (set === "katakana") return KATAKANA_KANA;
  return BASIC_KANA;
}
