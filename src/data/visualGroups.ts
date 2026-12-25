export type VisualGroupId =
  | "crossed-loops"
  | "right-leg"
  | "crossbar-loop"
  | "curled-tails"
  | "mirror-curves"
  | "round-belly"
  | "twin-strokes"
  | "simple-hooks"
  | "top-cap"
  | "slash-side"
  | "crossed-frames"
  | "distinctive-solos";

export interface VisualGroup {
  id: VisualGroupId;
  name: string;
  chars: readonly string[];
  link: string;
  tip: string;
}

export const VISUAL_GROUPS: readonly VisualGroup[] = [
  {
    id: "crossed-loops",
    name: "Crossed loops",
    chars: ["あ", "お", "ぬ", "め"],
    link: "Sweeping loop crossing a stem",
    tip: "Watch the tail end: ぬ curls into a knot, め stops clean, お has a floating dot, あ has a cross-bar hat.",
  },
  {
    id: "right-leg",
    name: "Tall stem + right leg",
    chars: ["ね", "れ", "わ"],
    link: "Vertical left stem with a loop or leg on the right",
    tip: "Same left pole, three endings: ね loops like a snail, れ kicks out sharply, わ rounds back inward.",
  },
  {
    id: "crossbar-loop",
    name: "Cross-bar + bottom loop",
    chars: ["は", "ほ", "ま", "よ"],
    link: "Horizontal bar(s) paired with a looped tail",
    tip: "Count the top bars and stems: は has 1 bar on the right, ほ has 2, ま has 2 with no left pole, よ has 1 short stub.",
  },
  {
    id: "curled-tails",
    name: "Curled tails",
    chars: ["る", "ろ", "そ"],
    link: "Zig or curve ending in a rounded curl",
    tip: "る closes its bottom curl into a loop; ろ leaves it wide open; そ adds a zigzag roof on top.",
  },
  {
    id: "mirror-curves",
    name: "Mirror curves",
    chars: ["さ", "き", "ち", "ら"],
    link: "Mirrored or stacked curves and bowls",
    tip: "Check direction and bars: さ has 1 bar facing left, き has 2 bars facing left, ち has 1 bar facing right, ら floats its top flick.",
  },
  {
    id: "round-belly",
    name: "Stem + round belly",
    chars: ["す", "む", "ゆ", "の"],
    link: "Central circular belly or swirl",
    tip: "Spot the loop shape: す hangs down straight, む kicks out with a dot, ゆ slices a circle with a pole, の is pure swirl.",
  },
  {
    id: "twin-strokes",
    name: "Twin strokes",
    chars: ["い", "り", "こ", "に"],
    link: "Two parallel vertical or horizontal strokes",
    tip: "Vertical twins: い (short right) vs り (tall curved right). Horizontal twins: こ (bare) vs に (adds a left pole).",
  },
  {
    id: "simple-hooks",
    name: "Simple hooks & bends",
    chars: ["し", "つ", "く", "へ", "て"],
    link: "Single sweeping stroke or bend",
    tip: "Follow the curve: し is a fishhook, つ is a wave crest, く points left, へ is a mountain peak, て has a flat top bar.",
  },
  {
    id: "top-cap",
    name: "Top cap / hat",
    chars: ["う", "え", "と"],
    link: "Short stroke perched on top",
    tip: "Check underneath the top mark: う curves smoothly, え zigs like an exotic bird, と forms a clean toe loop.",
  },
  {
    id: "slash-side",
    name: "Slash + side stroke",
    chars: ["か", "や", "け", "せ"],
    link: "Diagonal slash paired with side strokes",
    tip: "か has a curved hook + dot, や looks like a yak's face, け opens wide like a keg, せ crosses horizontally.",
  },
  {
    id: "crossed-frames",
    name: "Crossed frames",
    chars: ["た", "な", "も", "を"],
    link: "Intersecting cross with a trailing hook",
    tip: "た has a clean 'ta' cross on the left, な adds a curly tie, も is a hooked fishhook, を steps down into a bowl.",
  },
  {
    id: "distinctive-solos",
    name: "Distinctive solos",
    chars: ["ひ", "ふ", "み", "ん"],
    link: "Unmistakable standalone shapes",
    tip: "Instant visual anchors: ひ grins wide, ふ wears a Mount Fuji crest, み sweeps like a cursive 21, ん looks like an 'n'.",
  },
] as const;

export const VISUAL_GROUP_BY_ID: Record<VisualGroupId, VisualGroup> =
  Object.fromEntries(VISUAL_GROUPS.map((g) => [g.id, g])) as Record<
    VisualGroupId,
    VisualGroup
  >;
