import React from "react";

export type BuddyId =
  | "tala"
  | "tiko"
  | "cat"
  | "bunny"
  | "fox"
  | "bear"
  | "frog"
  | "owl"
  | "panda"
  | "lion"
  | "penguin"
  | "dino"
  | "mouse"
  | "whale"
  | "cow"
  | "dog"
  | "sheep"
  | "duck"
  | "pig"
  | "horse"
  | "monkey"
  | "rooster";

type EarKind = "round" | "long" | "triangle" | "flop" | "tiny" | "none";
type FaceKind = "round" | "oval" | "penguin" | "whale" | "frog" | "horse" | "tala" | "tiko";

interface BuddyDef {
  face: string;
  ear: string;
  inner: string;
  line?: string;
  earKind: EarKind;
  faceKind: FaceKind;
  muzzle?: string;
  nose?: string;
  patch?: string;
  accessory?: "lion" | "panda" | "sheep" | "dino" | "whale" | "cow" | "horse" | "owl" | "duck" | "pig" | "rooster";
}

export const BUDDY_DEFS: Record<BuddyId, BuddyDef> = {
  tala: { face: "#F7C85B", ear: "#F7C85B", inner: "#FFE39B", earKind: "none", faceKind: "tala", line: "#594A3C" },
  tiko: { face: "#7DD4BF", ear: "#66C4AE", inner: "#FFE9C7", earKind: "tiny", faceKind: "tiko", line: "#405E5A" },
  cat: { face: "#F2BC66", ear: "#F2BC66", inner: "#F9D7A3", earKind: "triangle", faceKind: "round", muzzle: "#FFE8C9", nose: "#D98B88", line: "#594A3C" },
  bunny: { face: "#F6E8DA", ear: "#F6E8DA", inner: "#F1AEB7", earKind: "long", faceKind: "round", muzzle: "#FFF8F1", nose: "#E58C9A", line: "#594A3C" },
  fox: { face: "#EE9662", ear: "#EE9662", inner: "#FFE4D1", earKind: "triangle", faceKind: "round", muzzle: "#FFF3E5", nose: "#5C3D3D", line: "#594A3C" },
  bear: { face: "#C99872", ear: "#C99872", inner: "#EBC7A8", earKind: "round", faceKind: "round", muzzle: "#F3D9C0", nose: "#5C3D3D", line: "#594A3C" },
  frog: { face: "#83BC72", ear: "#83BC72", inner: "#B6DC9A", earKind: "none", faceKind: "frog", muzzle: "#CBE7A8", line: "#405D3D" },
  owl: { face: "#A8CFDB", ear: "#8CBBCB", inner: "#FFF4DD", earKind: "triangle", faceKind: "round", accessory: "owl", line: "#594A3C" },
  panda: { face: "#FAF6EF", ear: "#4B4654", inner: "#4B4654", earKind: "round", faceKind: "round", accessory: "panda", muzzle: "#FFFFFF", nose: "#4B4654", line: "#4B4654" },
  lion: { face: "#EFC36A", ear: "#EFC36A", inner: "#F6D99A", earKind: "round", faceKind: "round", accessory: "lion", muzzle: "#FFE6BC", nose: "#8B5D4A", line: "#594A3C" },
  penguin: { face: "#5E7A96", ear: "#5E7A96", inner: "#F6F2EA", earKind: "none", faceKind: "penguin", line: "#3F5368" },
  dino: { face: "#87C68A", ear: "#87C68A", inner: "#C1E4B1", earKind: "none", faceKind: "round", accessory: "dino", muzzle: "#B6DFA2", nose: "#598356", line: "#456244" },
  mouse: { face: "#B7AFBD", ear: "#B7AFBD", inner: "#F1B8C1", earKind: "round", faceKind: "round", muzzle: "#E7DFE8", nose: "#E28697", line: "#594A3C" },
  whale: { face: "#75BDD9", ear: "#75BDD9", inner: "#D5EEF8", earKind: "none", faceKind: "whale", accessory: "whale", line: "#3D5A70" },
  cow: { face: "#FBF4EA", ear: "#FBF4EA", inner: "#F0C3C0", earKind: "flop", faceKind: "round", accessory: "cow", muzzle: "#F2B6BA", nose: "#A86970", line: "#594A3C" },
  dog: { face: "#DFB28A", ear: "#B88562", inner: "#E8B9A0", earKind: "flop", faceKind: "round", muzzle: "#F7E4D1", nose: "#5C3D3D", line: "#594A3C" },
  sheep: { face: "#EFE6D9", ear: "#EFE6D9", inner: "#F0C4C4", earKind: "flop", faceKind: "round", accessory: "sheep", muzzle: "#FFF9F0", nose: "#B68A86", line: "#594A3C" },
  duck: { face: "#F8D467", ear: "#F8D467", inner: "#FAE9A3", earKind: "tiny", faceKind: "round", accessory: "duck", line: "#594A3C" },
  pig: { face: "#F4B5C7", ear: "#EBA0B6", inner: "#F9D4DD", earKind: "triangle", faceKind: "round", accessory: "pig", line: "#594A3C" },
  horse: { face: "#D7A681", ear: "#D7A681", inner: "#F0C7B4", earKind: "triangle", faceKind: "horse", accessory: "horse", muzzle: "#F4D6C4", nose: "#765652", line: "#594A3C" },
  monkey: { face: "#B98565", ear: "#B98565", inner: "#EAC5AB", earKind: "round", faceKind: "round", muzzle: "#F2D4B8", nose: "#725044", line: "#594A3C" },
  rooster: { face: "#F8E7BA", ear: "#F8E7BA", inner: "#F0D08A", earKind: "none", faceKind: "round", accessory: "rooster", nose: "#E9954B", line: "#594A3C" },
};

function Ears({ def }: { def: BuddyDef }) {
  const { ear, inner, earKind } = def;
  if (earKind === "none") return null;
  if (earKind === "tiny") {
    return (
      <g>
        <path d="M58 58 Q46 28 73 46 Z" fill={ear} stroke={def.line ?? "#594A3C"} strokeWidth="6" strokeLinejoin="round" />
        <path d="M142 58 Q154 28 127 46 Z" fill={ear} stroke={def.line ?? "#594A3C"} strokeWidth="6" strokeLinejoin="round" />
      </g>
    );
  }
  if (earKind === "long") {
    return (
      <g stroke={def.line ?? "#594A3C"} strokeWidth="6">
        <ellipse cx="68" cy="46" rx="21" ry="48" fill={ear} transform="rotate(-8 68 46)" />
        <ellipse cx="132" cy="46" rx="21" ry="48" fill={ear} transform="rotate(8 132 46)" />
        <ellipse cx="68" cy="48" rx="9" ry="30" fill={inner} stroke="none" transform="rotate(-8 68 48)" />
        <ellipse cx="132" cy="48" rx="9" ry="30" fill={inner} stroke="none" transform="rotate(8 132 48)" />
      </g>
    );
  }
  if (earKind === "flop") {
    return (
      <g stroke={def.line ?? "#594A3C"} strokeWidth="6">
        <ellipse cx="45" cy="98" rx="22" ry="38" fill={ear} transform="rotate(22 45 98)" />
        <ellipse cx="155" cy="98" rx="22" ry="38" fill={ear} transform="rotate(-22 155 98)" />
        <ellipse cx="45" cy="102" rx="9" ry="21" fill={inner} stroke="none" transform="rotate(22 45 102)" />
        <ellipse cx="155" cy="102" rx="9" ry="21" fill={inner} stroke="none" transform="rotate(-22 155 102)" />
      </g>
    );
  }
  if (earKind === "triangle") {
    return (
      <g stroke={def.line ?? "#594A3C"} strokeWidth="6" strokeLinejoin="round">
        <path d="M42 80 L55 22 L92 59 Z" fill={ear} />
        <path d="M158 80 L145 22 L108 59 Z" fill={ear} />
        <path d="M55 65 L61 39 L79 58 Z" fill={inner} stroke="none" />
        <path d="M145 65 L139 39 L121 58 Z" fill={inner} stroke="none" />
      </g>
    );
  }
  return (
    <g stroke={def.line ?? "#594A3C"} strokeWidth="6">
      <circle cx="52" cy="60" r="28" fill={ear} />
      <circle cx="148" cy="60" r="28" fill={ear} />
      <circle cx="52" cy="60" r="14" fill={inner} stroke="none" />
      <circle cx="148" cy="60" r="14" fill={inner} stroke="none" />
    </g>
  );
}

/** Friendly original little face used for memory cards and animal games. */
const BuddyFace: React.FC<{ type: BuddyId; className?: string }> = ({ type, className }) => {
  const def = BUDDY_DEFS[type];
  const line = def.line ?? "#594A3C";
  const isTala = def.faceKind === "tala";
  const isTiko = def.faceKind === "tiko";
  const isPenguin = def.faceKind === "penguin";
  const isWhale = def.faceKind === "whale";
  const isFrog = def.faceKind === "frog";
  const isHorse = def.faceKind === "horse";

  const head = isTala
    ? "M100 20 L121 64 L171 69 L133 101 L145 152 L100 126 L55 152 L67 101 L29 69 L79 64 Z"
    : null;

  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true" focusable="false">
      {def.accessory === "lion" && (
        <g fill="#C6854F" stroke={line} strokeWidth="6">
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <circle key={i} cx={100 + Math.cos(a) * 72} cy={105 + Math.sin(a) * 66} r="25" />;
          })}
          <circle cx="100" cy="105" r="72" fill="#C6854F" />
        </g>
      )}
      {def.accessory === "sheep" && (
        <g fill="#FFF9F0" stroke={line} strokeWidth="6">
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return <circle key={i} cx={100 + Math.cos(a) * 64} cy={103 + Math.sin(a) * 60} r="25" />;
          })}
          <circle cx="100" cy="103" r="68" fill="#FFF9F0" />
        </g>
      )}
      {!isTala && def.earKind !== "none" && <Ears def={def} />}

      {isWhale ? (
        <g>
          <path d="M91 37 Q88 14 102 14 Q107 25 101 39" fill="none" stroke="#8ACDE3" strokeWidth="9" strokeLinecap="round" />
          <path d="M100 24 Q90 5 78 11" fill="none" stroke="#8ACDE3" strokeWidth="7" strokeLinecap="round" />
          <path d="M100 24 Q111 5 123 12" fill="none" stroke="#8ACDE3" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="100" cy="112" rx="80" ry="67" fill={def.face} stroke={line} strokeWidth="6" />
          <path d="M27 130 Q53 173 100 176 Q147 173 173 130 Q154 155 100 158 Q46 155 27 130Z" fill="#E8F6FB" />
        </g>
      ) : (
        <path
          d={head ?? "M100 48 C145 48 166 74 166 111 C166 151 138 173 100 173 C62 173 34 151 34 111 C34 74 55 48 100 48 Z"}
          fill={def.face}
          stroke={line}
          strokeWidth="6"
          strokeLinejoin="round"
        />
      )}

      {/* accessories behind / on the head */}
      {def.accessory === "dino" && (
        <g fill="#F4B768" stroke={line} strokeWidth="5" strokeLinejoin="round">
          <path d="M65 55 L78 30 L91 53 Z" />
          <path d="M91 49 L102 23 L114 51 Z" />
          <path d="M113 52 L128 30 L138 60 Z" />
          <path d="M39 117 Q22 126 42 141 Q50 149 58 148 Z" fill="#A5D59C" />
          <path d="M161 117 Q178 126 158 141 Q150 149 142 148 Z" fill="#A5D59C" />
        </g>
      )}
      {def.accessory === "owl" && (
        <g>
          <path d="M64 54 L76 29 L91 52 Z" fill={def.ear} stroke={line} strokeWidth="6" strokeLinejoin="round" />
          <path d="M136 54 L124 29 L109 52 Z" fill={def.ear} stroke={line} strokeWidth="6" strokeLinejoin="round" />
        </g>
      )}
      {def.accessory === "cow" && (
        <g>
          <path d="M60 59 Q43 32 52 28 Q67 28 72 53" fill="#EFE3D2" stroke={line} strokeWidth="6" strokeLinejoin="round" />
          <path d="M140 59 Q157 32 148 28 Q133 28 128 53" fill="#EFE3D2" stroke={line} strokeWidth="6" strokeLinejoin="round" />
          <ellipse cx="64" cy="114" rx="22" ry="16" fill="#C48E75" />
          <ellipse cx="143" cy="87" rx="18" ry="13" fill="#C48E75" />
        </g>
      )}
      {isTiko && (
        <>
          <ellipse cx="100" cy="139" rx="30" ry="23" fill="#FFEAC8" />
          <path d="M100 124 Q86 121 86 132 Q94 141 100 130 Q106 141 114 132 Q114 121 100 124Z" fill="#E99A4E" stroke={line} strokeWidth="4" strokeLinejoin="round" />
        </>
      )}
      {def.accessory === "sheep" && (
        <>
          <ellipse cx="100" cy="138" rx="32" ry="25" fill={def.muzzle} stroke={line} strokeWidth="4" />
          <path d="M100 124 Q88 122 88 132 Q94 139 100 130 Q106 139 112 132 Q112 122 100 124Z" fill={def.nose} />
          <path d="M100 137 Q100 149 85 144 M100 137 Q100 149 115 144" fill="none" stroke={line} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {def.accessory === "cow" && (
        <>
          <ellipse cx="100" cy="139" rx="40" ry="28" fill={def.muzzle} stroke={line} strokeWidth="5" />
          <ellipse cx="88" cy="133" rx="5" ry="7" fill={def.nose} />
          <ellipse cx="112" cy="133" rx="5" ry="7" fill={def.nose} />
          <path d="M84 151 Q100 160 116 151" fill="none" stroke={line} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {def.accessory === "panda" && (
        <>
          <ellipse cx="100" cy="137" rx="30" ry="23" fill="#FFFFFF" />
          <path d="M100 124 Q87 122 86 132 Q94 141 100 130 Q106 141 114 132 Q113 122 100 124Z" fill={def.nose} />
          <path d="M100 138 Q100 148 84 144 M100 138 Q100 148 116 144" fill="none" stroke={line} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {def.accessory === "rooster" && (
        <g fill="#EE7F79" stroke={line} strokeWidth="5" strokeLinejoin="round">
          <path d="M76 55 Q63 23 84 33 Q84 13 100 28 Q115 12 119 34 Q138 26 128 57 Q104 48 76 55Z" />
          <path d="M94 146 Q102 161 111 146 Q105 137 94 146Z" />
        </g>
      )}

      {/* eyes */}
      {(isPenguin || def.accessory === "owl" || isFrog) && (
        <g>
          <circle cx="100" cy="105" r="58" fill={isPenguin ? "#FBF7EF" : isFrog ? "#A7D690" : "#D7EEF4"} />
        </g>
      )}
      {isFrog && (
        <g fill={def.face} stroke={line} strokeWidth="6">
          <circle cx="68" cy="67" r="27" />
          <circle cx="132" cy="67" r="27" />
          <circle cx="68" cy="67" r="15" fill="#FFFDF5" />
          <circle cx="132" cy="67" r="15" fill="#FFFDF5" />
        </g>
      )}
      {def.accessory === "panda" && (
        <g fill="#4B4654">
          <ellipse cx="72" cy="105" rx="23" ry="28" transform="rotate(22 72 105)" />
          <ellipse cx="128" cy="105" rx="23" ry="28" transform="rotate(-22 128 105)" />
        </g>
      )}
      <g fill={isPenguin ? "#394C60" : "#3F3A4A"}>
        {isFrog ? (
          <>
            <circle cx="68" cy="67" r="8" />
            <circle cx="132" cy="67" r="8" />
          </>
        ) : (
          <>
            <ellipse cx={isPenguin || def.accessory === "owl" ? 75 : 74} cy="103" rx="9" ry="12" />
            <ellipse cx={isPenguin || def.accessory === "owl" ? 125 : 126} cy="103" rx="9" ry="12" />
          </>
        )}
      </g>
      <g fill="#FFFFFF">
        <circle cx={isFrog ? 71 : isPenguin || def.accessory === "owl" ? 78 : 77} cy="99" r="3.2" />
        <circle cx={isFrog ? 135 : isPenguin || def.accessory === "owl" ? 128 : 129} cy="99" r="3.2" />
      </g>

      {/* cheeks */}
      <circle cx="56" cy="128" r="11" fill="#F29BA1" opacity="0.48" />
      <circle cx="144" cy="128" r="11" fill="#F29BA1" opacity="0.48" />

      {/* noses, bills, snouts and mouths */}
      {(isTala || isTiko) && (
        <g>
          <path d="M84 129 Q100 148 116 129" fill="none" stroke={line} strokeWidth="6" strokeLinecap="round" />
          <path d="M91 143 Q100 151 109 143" fill="#F08A8A" opacity="0.8" />
        </g>
      )}
      {def.accessory === "owl" && (
        <>
          <path d="M100 113 L87 129 L100 142 L113 129 Z" fill="#EFA25B" stroke={line} strokeWidth="5" strokeLinejoin="round" />
          <path d="M62 155 Q100 179 138 155" fill="none" stroke={line} strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {def.accessory === "duck" && (
        <>
          <ellipse cx="100" cy="131" rx="34" ry="19" fill="#F19A4E" stroke={line} strokeWidth="5" />
          <path d="M70 131 Q100 143 130 131" fill="none" stroke="#D57B3D" strokeWidth="4" strokeLinecap="round" />
          <circle cx="91" cy="147" r="2.5" fill="#B86B36" />
          <circle cx="109" cy="147" r="2.5" fill="#B86B36" />
        </>
      )}
      {def.accessory === "pig" && (
        <>
          <ellipse cx="100" cy="132" rx="36" ry="25" fill="#EFA0B8" stroke={line} strokeWidth="5" />
          <ellipse cx="88" cy="131" rx="5" ry="8" fill="#B96D82" />
          <ellipse cx="112" cy="131" rx="5" ry="8" fill="#B96D82" />
          <path d="M83 151 Q100 160 117 151" fill="none" stroke={line} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {def.accessory === "whale" && (
        <>
          <path d="M68 145 Q100 165 132 145" fill="none" stroke={line} strokeWidth="5" strokeLinecap="round" />
          <circle cx="88" cy="131" r="4" fill="#EAF7FB" opacity="0.7" />
          <circle cx="112" cy="131" r="4" fill="#EAF7FB" opacity="0.7" />
        </>
      )}
      {isPenguin && (
        <>
          <path d="M86 126 Q100 111 114 126 Q104 143 100 145 Q96 143 86 126Z" fill="#F2A04E" stroke={line} strokeWidth="5" strokeLinejoin="round" />
          <path d="M65 151 Q100 176 135 151" fill="none" stroke="#3F5368" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {isFrog && <path d="M58 130 Q100 169 142 130" fill="none" stroke={line} strokeWidth="6" strokeLinecap="round" />}
      {def.accessory === "rooster" && (
        <>
          <path d="M100 109 L83 126 L100 141 L117 126Z" fill="#EFA052" stroke={line} strokeWidth="5" strokeLinejoin="round" />
          <path d="M74 152 Q100 170 126 152" fill="none" stroke={line} strokeWidth="5" strokeLinecap="round" />
        </>
      )}

      {(def.earKind === "round" || def.earKind === "flop" || def.earKind === "triangle" || def.earKind === "long") &&
        !isTala &&
        !def.accessory &&
        !isHorse && (
          <>
            <ellipse cx="100" cy={def.accessory === "panda" ? 137 : 133} rx={def.accessory === "panda" ? 30 : 33} ry="23" fill={def.muzzle ?? "#FFF4E6"} />
            {def.muzzle && !def.accessory && (
              <>
                <path
                  d={
                    type === "fox"
                      ? "M100 112 L83 122 Q86 140 100 140 Q114 140 117 122 Z"
                      : "M100 116 Q87 113 84 124 Q93 132 100 124 Q107 132 116 124 Q113 113 100 116Z"
                  }
                  fill={def.nose}
                />
                <path d="M100 130 Q100 142 84 142 M100 130 Q100 142 116 142" fill="none" stroke={line} strokeWidth="4.5" strokeLinecap="round" />
              </>
            )}
            {type === "bunny" && (
              <>
                <rect x="92" y="143" width="7" height="12" rx="3" fill="#FFFFFF" stroke={line} strokeWidth="3" />
                <rect x="101" y="143" width="7" height="12" rx="3" fill="#FFFFFF" stroke={line} strokeWidth="3" />
              </>
            )}
            {type === "cat" && (
              <g fill="none" stroke={line} strokeWidth="3" strokeLinecap="round">
                <path d="M80 132 L45 125 M82 140 L47 142 M120 132 L155 125 M118 140 L153 142" />
              </g>
            )}
            {type === "mouse" && (
              <g fill="none" stroke={line} strokeWidth="3" strokeLinecap="round">
                <path d="M78 132 L40 125 M80 140 L41 143 M122 132 L160 125 M120 140 L159 143" />
              </g>
            )}
            {type === "dog" && (
              <>
                <path d="M100 123 Q82 116 78 127 Q88 134 100 127 Q112 134 122 127 Q118 116 100 123Z" fill={def.nose} />
                <path d="M100 132 Q96 150 84 146 M100 132 Q104 150 116 146" fill="none" stroke={line} strokeWidth="4.5" strokeLinecap="round" />
                <path d="M91 150 Q100 170 109 150Z" fill="#EE9296" />
              </>
            )}
            {type === "bear" && (
              <>
                <ellipse cx="100" cy="128" rx="16" ry="11" fill={def.nose} />
                <path d="M100 139 Q100 151 84 147 M100 139 Q100 151 116 147" fill="none" stroke={line} strokeWidth="4.5" strokeLinecap="round" />
              </>
            )}
          </>
        )}

      {def.accessory === "lion" && (
        <>
          <ellipse cx="100" cy="138" rx="31" ry="24" fill="#FFE9C8" />
          <path d="M100 124 Q87 121 86 131 Q94 140 100 130 Q106 140 114 131 Q113 121 100 124Z" fill="#8A5B4B" />
          <path d="M100 136 Q100 149 83 144 M100 136 Q100 149 117 144" fill="none" stroke={line} strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
      {isHorse && (
        <>
          <path d="M61 49 Q83 26 108 50 Q82 56 64 82 Q69 62 61 49Z" fill="#8F664E" stroke={line} strokeWidth="5" strokeLinejoin="round" />
          <ellipse cx="100" cy="138" rx="40" ry="31" fill={def.muzzle} stroke={line} strokeWidth="5" />
          <ellipse cx="88" cy="133" rx="5" ry="8" fill={def.nose} />
          <ellipse cx="112" cy="133" rx="5" ry="8" fill={def.nose} />
          <path d="M84 154 Q100 163 116 154" fill="none" stroke={line} strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}

    </svg>
  );
};

export default BuddyFace;
