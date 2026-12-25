import type { KanaEntry } from "./kana";

export type KatakanaGroupId =
  | "kata-dots-sweep"
  | "kata-hood-curve"
  | "kata-box-frames"
  | "kata-top-sweep"
  | "kata-angles"
  | "kata-twin-legs"
  | "kata-bars"
  | "kata-crosses"
  | "kata-t-frames"
  | "kata-poles-trees"
  | "kata-minimal";

export interface KatakanaGroup {
  id: KatakanaGroupId;
  name: string;
  chars: readonly string[];
  link: string;
  tip: string;
}

export const KATAKANA_GROUPS: readonly KatakanaGroup[] = [
  {
    id: "kata-dots-sweep",
    name: "Dots + sweeping curve",
    chars: ["シ", "ツ", "ソ", "ン"],
    link: "Short tick(s) paired with one sweeping stroke",
    tip: "Look at the stroke angle: シ & ン line up horizontally and sweep UP; ツ & ソ line up vertically and sweep DOWN.",
  },
  {
    id: "kata-hood-curve",
    name: "Top bar / hood + curve",
    chars: ["ク", "タ", "ワ", "ウ", "ケ"],
    link: "Short angled cap over a sweeping left-to-right curve",
    tip: "Compare the hood: ク is bare; タ adds a cross tick inside; ワ closes flat on top; ウ adds a vertical crown dot; ケ adds a straight right arm.",
  },
  {
    id: "kata-box-frames",
    name: "Boxy frames",
    chars: ["コ", "ユ", "ヨ", "ロ"],
    link: "Square right-facing corners and horizontal bars",
    tip: "Count the bars: コ is open left (2 bars); ヨ adds a middle bar (3 bars); ユ extends the bottom floor past the right wall; ロ closes all 4 sides.",
  },
  {
    id: "kata-top-sweep",
    name: "Top bar + sweeping tail",
    chars: ["フ", "ラ", "ヲ", "ス", "ヌ"],
    link: "Horizontal top bar dropping diagonally left",
    tip: "フ is plain; ラ adds a floating roof bar; ヲ adds a second inner bar; ス kicks a right leg from the sweep; ヌ crosses straight through the middle.",
  },
  {
    id: "kata-angles",
    name: "Sharp angles",
    chars: ["ア", "マ", "ム", "ヤ"],
    link: "Crisp triangular or hooked corners",
    tip: "ア drops a curved hook under a wide cap; マ clicks sharply in with a short tick; ム builds a sitting triangle; ヤ slices downward through a flat angled cap.",
  },
  {
    id: "kata-twin-legs",
    name: "Twin vertical legs",
    chars: ["リ", "ル", "レ", "ハ"],
    link: "Two strokes or legs opening outward",
    tip: "リ stands tall and parallel; ル bends its left leg out and hooks the right leg up; レ joins into one sharp L-kick; ハ spreads apart like an open tent.",
  },
  {
    id: "kata-bars",
    name: "Stacked horizontal bars",
    chars: ["ニ", "ミ", "エ", "ヒ"],
    link: "Parallel horizontal strokes",
    tip: "ニ is 2 flat bars; ミ is 3 slanted bars; エ links 2 bars with a center girder; ヒ hooks a vertical left spine onto 2 bars.",
  },
  {
    id: "kata-crosses",
    name: "Crosses & hooks",
    chars: ["カ", "キ", "セ", "モ", "サ"],
    link: "Crossbars intersected by vertical/angled stems",
    tip: "カ has one angled slash over a hook; キ crosses 2 slanted bars; セ drops a flat bottom L under a hooked bar; モ caps a straight center bar; サ pushes the right stem lower than the left.",
  },
  {
    id: "kata-t-frames",
    name: "T-frames & crosses",
    chars: ["テ", "チ", "ナ", "オ"],
    link: "Balanced crossbar with a downward stroke",
    tip: "テ is a bare table with a curved bottom leg; チ caps that table with a slanted roof; ナ simplifies to a clean plus-curve; オ adds a kicking foot slash on the left.",
  },
  {
    id: "kata-poles-trees",
    name: "Poles & branching trees",
    chars: ["イ", "ト", "ネ", "ホ"],
    link: "Strong vertical stem with side branches",
    tip: "イ hangs a slanted roof over a straight pole; ト sprouts one short right branch; ネ crowns a cross with a top tick and left sweep; ホ stands like a symmetrical tree with two side drops.",
  },
  {
    id: "kata-minimal",
    name: "Minimal strokes",
    chars: ["ノ", "メ", "ヘ"],
    link: "One or two clean basic strokes",
    tip: "ノ is one diagonal slash; メ crosses two slashes like an X; ヘ is one mountain peak identical to hiragana へ.",
  },
] as const;

export const KATAKANA_GROUP_BY_ID: Record<KatakanaGroupId, KatakanaGroup> =
  Object.fromEntries(KATAKANA_GROUPS.map((g) => [g.id, g])) as Record<
    KatakanaGroupId,
    KatakanaGroup
  >;

export const KATAKANA_KANA: readonly KanaEntry[] = [
  // 1. Dots + sweeping curve: シ ツ ソ ン
  {
    char: "シ",
    romaji: "shi",
    aliases: ["si"],
    set: "katakana",
    katakanaGroupId: "kata-dots-sweep",
    mnemonic: "A smiling face with two stacked eyes and a wide grin sweeping UP ('she' smiles).",
    confusables: [
      { char: "ツ", diff: "シ stacks its two ticks vertically and sweeps UP from the bottom-left." },
      { char: "ン", diff: "シ has TWO short ticks on the left; ン has only ONE." },
    ],
  },
  {
    char: "ツ",
    romaji: "tsu",
    aliases: ["tu"],
    set: "katakana",
    katakanaGroupId: "kata-dots-sweep",
    mnemonic: "Two side-by-side raindrops falling straight DOWN into a curved drop ('tsu').",
    confusables: [
      { char: "シ", diff: "ツ places its two ticks side by side along the top and sweeps DOWN." },
      { char: "ソ", diff: "ツ has TWO top ticks; ソ has only ONE." },
    ],
  },
  {
    char: "ソ",
    romaji: "so",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-dots-sweep",
    mnemonic: "A single needle dot falling straight DOWN toward a steep seam ('so' = sew).",
    confusables: [
      { char: "ン", diff: "ソ tilts its short tick steeply DOWN and drops from top-right." },
      { char: "ツ", diff: "ソ has only ONE top tick instead of two." },
    ],
  },
  {
    char: "ン",
    romaji: "n",
    aliases: ["nn"],
    set: "katakana",
    katakanaGroupId: "kata-dots-sweep",
    mnemonic: "One flat wink tick with a sweeping smile curving UP like 'n'.",
    confusables: [
      { char: "ソ", diff: "ン lies its tick flatter on the upper left and sweeps UP from bottom-left." },
      { char: "シ", diff: "ン has only ONE short tick instead of two." },
    ],
  },

  // 2. Top bar / hood + curve: ク タ ワ ウ ケ
  {
    char: "ク",
    romaji: "ku",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-hood-curve",
    mnemonic: "A tall cook's hat leaning forward with an open side ('ku').",
    confusables: [
      { char: "タ", diff: "ク has no extra dash cutting across the middle." },
      { char: "ケ", diff: "ク wraps cleanly on the left with no vertical stem extending down." },
    ],
  },
  {
    char: "タ",
    romaji: "ta",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-hood-curve",
    mnemonic: "A crisp taco wedge sliced across the middle with one line ('ta').",
    confusables: [
      { char: "ク", diff: "タ adds a short diagonal tick inside the curve." },
      { char: "ヌ", diff: "タ keeps its inner mark tucked inside instead of slashing past the curve." },
    ],
  },
  {
    char: "ワ",
    romaji: "wa",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-hood-curve",
    mnemonic: "A wide wine glass rim with a flat top and curved right edge ('wa').",
    confusables: [
      { char: "ウ", diff: "ワ has a flat top with NO vertical crown tick sticking up." },
      { char: "フ", diff: "ワ adds a short vertical wall on the left side." },
    ],
  },
  {
    char: "ウ",
    romaji: "u",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-hood-curve",
    mnemonic: "Same shape as ワ, wearing an umbrella crown tick right on top ('u').",
    confusables: [
      { char: "ワ", diff: "ウ adds a short vertical line sticking out above the center." },
    ],
  },
  {
    char: "ケ",
    romaji: "ke",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-hood-curve",
    mnemonic: "A capital 'K' rotated flat — looks like a tilted keg lid ('ke').",
    confusables: [
      { char: "ク", diff: "ケ extends its right vertical stroke straight across a flat top bar." },
    ],
  },

  // 3. Boxy frames: コ ユ ヨ ロ
  {
    char: "コ",
    romaji: "ko",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-box-frames",
    mnemonic: "Two crisp corners forming an open bracket box ('ko' = corner).",
    confusables: [
      { char: "ユ", diff: "コ stops its bottom bar flush with the right vertical wall." },
      { char: "ヨ", diff: "コ has NO middle horizontal bar." },
      { char: "ロ", diff: "コ leaves the left side completely open." },
    ],
  },
  {
    char: "ユ",
    romaji: "yu",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-box-frames",
    mnemonic: "A U-shaped periscope sticking up from a long flat ocean line ('yu').",
    confusables: [
      { char: "コ", diff: "ユ extends its bottom horizontal line clearly past the right wall." },
    ],
  },
  {
    char: "ヨ",
    romaji: "yo",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-box-frames",
    mnemonic: "A backwards capital 'E' pointing toward 'YO!'",
    confusables: [
      { char: "コ", diff: "ヨ adds a third horizontal bar right through the middle." },
    ],
  },
  {
    char: "ロ",
    romaji: "ro",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-box-frames",
    mnemonic: "A closed square roadblock with all four walls shut ('ro' = road).",
    confusables: [
      { char: "コ", diff: "ロ closes the left wall into a full square box." },
    ],
  },

  // 4. Top bar + sweeping tail: フ ラ ヲ ス ヌ
  {
    char: "フ",
    romaji: "fu",
    aliases: ["hu"],
    set: "katakana",
    katakanaGroupId: "kata-top-sweep",
    mnemonic: "A sleek falcon wing sweeping right then dropping left ('fu').",
    confusables: [
      { char: "ワ", diff: "フ has no vertical wall on the left side." },
      { char: "ラ", diff: "フ has no floating roof bar above it." },
    ],
  },
  {
    char: "ラ",
    romaji: "ra",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-top-sweep",
    mnemonic: "A rocking chair rocking under a short floating visor ('ra').",
    confusables: [
      { char: "ヲ", diff: "ラ keeps its top bar short and disconnected above the lower curve." },
      { char: "フ", diff: "ラ adds a floating horizontal stroke above フ." },
    ],
  },
  {
    char: "ヲ",
    romaji: "wo",
    aliases: ["o"],
    set: "katakana",
    katakanaGroupId: "kata-top-sweep",
    mnemonic: "Two parallel diving boards stacked above a splashing sweep ('wo').",
    confusables: [
      { char: "ラ", diff: "ヲ connects its right edge down across both horizontal bars." },
      { char: "フ", diff: "ヲ adds a second horizontal bar underneath the top bar." },
    ],
  },
  {
    char: "ス",
    romaji: "su",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-top-sweep",
    mnemonic: "A skier zooming down a slope with one trailing ski pole leg ('su').",
    confusables: [
      { char: "ヌ", diff: "ス stops its short leg ON the curve without crossing through." },
      { char: "フ", diff: "ス adds a diagonal leg kicking out to the bottom right." },
    ],
  },
  {
    char: "ヌ",
    romaji: "nu",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-top-sweep",
    mnemonic: "A noodle hanging over a hook with a chopstick crossing right through it ('nu').",
    confusables: [
      { char: "ス", diff: "ヌ slices its diagonal stroke completely across the main sweep." },
      { char: "タ", diff: "ヌ pushes its crossing tick outside the bottom-right corner." },
    ],
  },

  // 5. Sharp angles: ア マ ム ヤ
  {
    char: "ア",
    romaji: "a",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-angles",
    mnemonic: "A sharp axe blade dropping cleanly beneath a flat top bar ('a').",
    confusables: [
      { char: "マ", diff: "ア sweeps a tall curved handle down the middle; マ bends into a sharp corner." },
      { char: "ヤ", diff: "ア caps the top horizontally and hooks its blade smoothly left." },
    ],
  },
  {
    char: "マ",
    romaji: "ma",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-angles",
    mnemonic: "A manta ray wing angled sharply down with a tiny tail dot ('ma').",
    confusables: [
      { char: "ア", diff: "マ pulls sharply inward to meet a short diagonal stroke instead of a curved tail." },
      { char: "ム", diff: "マ points its sharp angle up-right; ム sits flat like a triangle." },
    ],
  },
  {
    char: "ム",
    romaji: "mu",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-angles",
    mnemonic: "A simple triangular moose nose sitting low with a short nostril tick ('mu').",
    confusables: [
      { char: "マ", diff: "ム flips the corner to the bottom left with a short tick on the right." },
    ],
  },
  {
    char: "ヤ",
    romaji: "ya",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-angles",
    mnemonic: "A sharp yak horn slicing straight down through an angled top hook ('ya').",
    confusables: [
      { char: "ア", diff: "ヤ uses a straight angled line slicing downward rather than a curved left tail." },
    ],
  },

  // 6. Twin vertical legs: リ ル レ ハ
  {
    char: "リ",
    romaji: "ri",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-twin-legs",
    mnemonic: "Two tall straight reeds standing side by side — twins of hiragana り ('ri').",
    confusables: [
      { char: "ル", diff: "リ keeps its right stroke smooth and curving left (no upward flick hook)." },
    ],
  },
  {
    char: "ル",
    romaji: "ru",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-twin-legs",
    mnemonic: "Two tree roots spreading out — right root curls sharply upward ('ru').",
    confusables: [
      { char: "レ", diff: "ル has TWO separate vertical strokes." },
      { char: "リ", diff: "ル hooks its right leg sharply upward instead of curving down left." },
    ],
  },
  {
    char: "レ",
    romaji: "re",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-twin-legs",
    mnemonic: "One sharp razor checkmark kicking straight up to the right ('re').",
    confusables: [
      { char: "ル", diff: "レ is ONE single hooked stroke with no separate left leg." },
    ],
  },
  {
    char: "ハ",
    romaji: "ha",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-twin-legs",
    mnemonic: "Two open halves leaning apart like a little rice hat ('ha').",
    confusables: [
      { char: "ヘ", diff: "ハ separates its two lines at the top and slants outward." },
    ],
  },

  // 7. Stacked horizontal bars: ニ ミ エ ヒ
  {
    char: "ニ",
    romaji: "ni",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-bars",
    mnemonic: "Two neat horizontal needles stacked flat — literally means 'two' ('ni').",
    confusables: [
      { char: "ミ", diff: "ニ has TWO flat horizontal strokes (no third bar)." },
      { char: "エ", diff: "ニ has NO vertical bar linking the top and bottom." },
    ],
  },
  {
    char: "ミ",
    romaji: "mi",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-bars",
    mnemonic: "Three tilted missile stripes flying smoothly down right ('mi').",
    confusables: [
      { char: "ニ", diff: "ミ has THREE slanted bars instead of two flat ones." },
    ],
  },
  {
    char: "エ",
    romaji: "e",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-bars",
    mnemonic: "A steel I-beam girder holding up an elevator floor ('e').",
    confusables: [
      { char: "ニ", diff: "エ connects its two horizontal bars right down the center." },
    ],
  },
  {
    char: "ヒ",
    romaji: "hi",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-bars",
    mnemonic: "A person leaning back laughing 'hee hee!' in a neat L-chair.",
    confusables: [
      { char: "セ", diff: "ヒ puts its horizontal bar strictly to the right of the vertical spine." },
    ],
  },

  // 8. Crosses & hooks: カ キ セ モ サ
  {
    char: "カ",
    romaji: "ka",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-crosses",
    mnemonic: "Just like hiragana か, sharpened into a crisp angle with no side dot ('ka').",
    confusables: [
      { char: "ヤ", diff: "カ drops straight down and curls smoothly left without crossing top-left." },
    ],
  },
  {
    char: "キ",
    romaji: "ki",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-crosses",
    mnemonic: "A stripped skeleton key — exact top half of hiragana き ('ki').",
    confusables: [
      { char: "サ", diff: "キ keeps both bars slanted and cuts straight down through the center." },
      { char: "モ", diff: "キ has NO bottom L-curve turning right." },
    ],
  },
  {
    char: "セ",
    romaji: "se",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-crosses",
    mnemonic: "A sleek angular version of hiragana せ sitting flat like a seat ('se').",
    confusables: [
      { char: "ヒ", diff: "セ crosses a hooked bar completely across the left vertical line." },
    ],
  },
  {
    char: "モ",
    romaji: "mo",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-crosses",
    mnemonic: "Two flat parallel bars skewered into a flat L — echoes hiragana も ('mo').",
    confusables: [
      { char: "キ", diff: "モ wraps its bottom center stem into a flat right-facing floor." },
    ],
  },
  {
    char: "サ",
    romaji: "sa",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-crosses",
    mnemonic: "A saddle resting between a short left post and a tall curving right post ('sa').",
    confusables: [
      { char: "キ", diff: "サ has ONE horizontal bar with two separate vertical posts." },
    ],
  },

  // 9. T-frames & crosses: テ チ ナ オ
  {
    char: "テ",
    romaji: "te",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-t-frames",
    mnemonic: "A sturdy telephone pole with two flat crossarms ('te').",
    confusables: [
      { char: "チ", diff: "テ has a flat horizontal top bar instead of a slanted roof." },
    ],
  },
  {
    char: "チ",
    romaji: "chi",
    aliases: ["ti"],
    set: "katakana",
    katakanaGroupId: "kata-t-frames",
    mnemonic: "A tiny cheerful cheerleader standing under a slanted visor cap ('chi').",
    confusables: [
      { char: "テ", diff: "チ tilts its top bar downward right like a visor instead of staying flat." },
      { char: "ナ", diff: "チ adds a distinct third stroke slanted across the top." },
    ],
  },
  {
    char: "ナ",
    romaji: "na",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-t-frames",
    mnemonic: "A sleek knife hilt curving sharply down to the left ('na').",
    confusables: [
      { char: "チ", diff: "ナ has NO top roof bar above the horizontal cross." },
      { char: "オ", diff: "ナ omits the extra diagonal kicking foot on the left." },
    ],
  },
  {
    char: "オ",
    romaji: "o",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-t-frames",
    mnemonic: "An opera singer standing proudly with one wide kicking cape leg ('o').",
    confusables: [
      { char: "ナ", diff: "オ puts a straight vertical pole through the right side with a diagonal left kick." },
      { char: "ホ", diff: "オ has only ONE diagonal side drop on the left." },
    ],
  },

  // 10. Poles & branching trees: イ ト ネ ホ
  {
    char: "イ",
    romaji: "i",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-poles-trees",
    mnemonic: "An easel stand supporting a slanted roof stroke ('i').",
    confusables: [
      { char: "ト", diff: "イ starts with a long diagonal roof on the left instead of a right branch." },
    ],
  },
  {
    char: "ト",
    romaji: "to",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-poles-trees",
    mnemonic: "A totem pole with one stubby branch pointing down-right ('to').",
    confusables: [
      { char: "イ", diff: "ト places its short diagonal stroke on the RIGHT side of a straight pole." },
    ],
  },
  {
    char: "ネ",
    romaji: "ne",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-poles-trees",
    mnemonic: "A nesting bird perched atop a tidy wooden post with branches ('ne').",
    confusables: [
      { char: "ホ", diff: "ネ adds a short vertical crown tick and bends cleanly down-left without symmetrical wings." },
    ],
  },
  {
    char: "ホ",
    romaji: "ho",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-poles-trees",
    mnemonic: "A holy symmetrical pine tree flanked by two balanced side drops ('ho').",
    confusables: [
      { char: "オ", diff: "ホ drops TWO symmetrical side marks flanking the vertical trunk." },
      { char: "ネ", diff: "ホ has no top crown tick and balances both sides equally." },
    ],
  },

  // 11. Minimal strokes: ノ メ ヘ
  {
    char: "ノ",
    romaji: "no",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-minimal",
    mnemonic: "One clean diagonal slash — a minimalist 'NO!' sign.",
    confusables: [
      { char: "メ", diff: "ノ is just one stroke with no crossing slash." },
    ],
  },
  {
    char: "メ",
    romaji: "me",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-minimal",
    mnemonic: "An X mark slicing over a winking eye ('me' = eye).",
    confusables: [
      { char: "ノ", diff: "メ adds a short slash crossing straight across ノ." },
    ],
  },
  {
    char: "ヘ",
    romaji: "he",
    aliases: [],
    set: "katakana",
    katakanaGroupId: "kata-minimal",
    mnemonic: "A mountain peak pointing up toward heaven — identical to hiragana へ!",
    confusables: [
      { char: "ハ", diff: "ヘ joins cleanly at a single sharp peak instead of two separate strokes." },
    ],
  },
] as const;
