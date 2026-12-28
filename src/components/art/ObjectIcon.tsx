import React from "react";
import BuddyFace from "./BuddyFace";

const INK = "#594A3C";

export type ObjectName =
  | "apple"
  | "ball"
  | "balloon"
  | "banana"
  | "bear"
  | "berry"
  | "bird"
  | "boat"
  | "book"
  | "butterfly"
  | "cake"
  | "car"
  | "carrot"
  | "cat"
  | "cheese"
  | "cloud"
  | "cookie"
  | "duck"
  | "elephant"
  | "fish"
  | "flower"
  | "frog"
  | "hat"
  | "heart"
  | "house"
  | "leaf"
  | "moon"
  | "milk"
  | "nest"
  | "owl"
  | "orange"
  | "pear"
  | "bread"
  | "rabbit"
  | "rainbow"
  | "rocket"
  | "rooster"
  | "star"
  | "sun"
  | "tree"
  | "umbrella"
  | "whale";

const BUDDY_OBJECTS: Partial<Record<ObjectName, "cat" | "duck" | "owl" | "whale" | "frog" | "bear" | "bunny">> = {
  cat: "cat",
  duck: "duck",
  owl: "owl",
  whale: "whale",
  frog: "frog",
  bear: "bear",
  rabbit: "bunny",
};

const content = (name: ObjectName): React.ReactNode => {
  switch (name) {
    case "apple":
      return (
        <>
          <path d="M80 48 C54 29 25 52 31 88 C37 123 61 140 80 131 C99 140 123 123 129 88 C135 52 106 29 80 48Z" fill="#EF7B73" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M80 50 Q81 33 89 25" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <path d="M88 36 Q108 16 121 33 Q107 51 88 36Z" fill="#88BD78" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <ellipse cx="54" cy="76" rx="9" ry="15" fill="#FFC1B8" opacity=".8" transform="rotate(24 54 76)" />
        </>
      );
    case "ball":
      return (
        <>
          <circle cx="80" cy="83" r="53" fill="#F4B36C" stroke={INK} strokeWidth="6" />
          <path d="M31 77 Q80 108 129 77" fill="none" stroke="#6EAAD9" strokeWidth="14" />
          <path d="M43 113 Q80 87 117 113" fill="none" stroke="#F7DF91" strokeWidth="11" />
          <path d="M80 30 Q60 82 80 136" fill="none" stroke="#EF8B8E" strokeWidth="9" opacity=".8" />
          <circle cx="58" cy="58" r="8" fill="#FFF" opacity=".55" />
        </>
      );
    case "balloon":
      return (
        <>
          <path d="M80 118 Q86 132 76 141 Q90 147 83 154" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M80 42 C51 42 35 67 40 91 C44 110 66 123 80 124 C94 123 116 110 120 91 C125 67 109 42 80 42Z" fill="#F090A9" stroke={INK} strokeWidth="6" />
          <path d="M68 121 L80 113 L92 121 L80 128Z" fill="#E17D97" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <ellipse cx="62" cy="67" rx="8" ry="15" fill="#FFE5EC" opacity=".7" transform="rotate(24 62 67)" />
        </>
      );
    case "banana":
      return (
        <>
          <path d="M34 63 C46 114 106 136 139 102 C137 130 105 148 73 137 C43 127 23 98 34 63Z" fill="#F6D365" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M40 72 C57 108 103 124 130 105" fill="none" stroke="#FBE8A7" strokeWidth="9" strokeLinecap="round" />
          <path d="M132 102 Q145 98 143 85" fill="none" stroke="#A58054" strokeWidth="8" strokeLinecap="round" />
        </>
      );
    case "berry":
      return (
        <>
          <circle cx="60" cy="88" r="26" fill="#D778A0" stroke={INK} strokeWidth="5" />
          <circle cx="100" cy="90" r="27" fill="#E58AAE" stroke={INK} strokeWidth="5" />
          <circle cx="81" cy="111" r="27" fill="#D778A0" stroke={INK} strokeWidth="5" />
          <path d="M81 56 L62 47 L74 68 L82 60 L91 68 L102 47Z" fill="#7FB574" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="53" cy="82" r="4" fill="#FFE4EF" />
          <circle cx="93" cy="84" r="4" fill="#FFE4EF" />
          <circle cx="74" cy="105" r="4" fill="#FFE4EF" />
        </>
      );
    case "bird":
      return (
        <>
          <path d="M103 55 Q125 30 145 48 Q131 51 125 68Z" fill="#83B8E5" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <ellipse cx="82" cy="89" rx="48" ry="44" fill="#82C6DA" stroke={INK} strokeWidth="6" />
          <ellipse cx="93" cy="107" rx="30" ry="24" fill="#FFF0CF" />
          <path d="M47 91 L26 97 L48 105Z" fill="#F0A24D" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <circle cx="68" cy="79" r="7" fill="#3F3A4A" />
          <circle cx="71" cy="76" r="2.3" fill="#FFF" />
          <path d="M57 118 Q44 108 36 118" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
          <path d="M75 134 L72 148 M92 133 L94 148" stroke="#E3944E" strokeWidth="5" strokeLinecap="round" />
        </>
      );
    case "boat":
      return (
        <>
          <path d="M83 31 L83 86 L124 86 Q124 58 83 31Z" fill="#FFF4DC" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M77 46 L42 86 L77 86Z" fill="#F6BC6F" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M22 89 H138 L120 124 H42Z" fill="#E98173" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M76 35 L76 86" stroke={INK} strokeWidth="5" />
          <path d="M20 137 Q32 128 44 137 T68 137 T92 137 T116 137 T140 137" fill="none" stroke="#79B8D9" strokeWidth="6" strokeLinecap="round" />
        </>
      );
    case "book":
      return (
        <>
          <path d="M24 48 Q53 37 80 51 Q107 37 136 48 L136 123 Q104 111 80 124 Q56 111 24 123Z" fill="#F3C16A" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M80 51 L80 124" stroke={INK} strokeWidth="5" />
          <path d="M34 60 Q53 54 70 63 M34 76 Q53 70 70 79 M90 63 Q107 54 126 60 M90 79 Q107 70 126 76" fill="none" stroke="#A8794A" strokeWidth="4" strokeLinecap="round" />
          <path d="M100 35 Q109 18 118 27" fill="none" stroke="#8FB46F" strokeWidth="8" strokeLinecap="round" />
        </>
      );
    case "butterfly":
      return (
        <>
          <ellipse cx="58" cy="68" rx="35" ry="38" fill="#F29AA6" stroke={INK} strokeWidth="6" transform="rotate(-22 58 68)" />
          <ellipse cx="102" cy="68" rx="35" ry="38" fill="#F29AA6" stroke={INK} strokeWidth="6" transform="rotate(22 102 68)" />
          <ellipse cx="61" cy="111" rx="25" ry="29" fill="#F4C15E" stroke={INK} strokeWidth="6" transform="rotate(18 61 111)" />
          <ellipse cx="99" cy="111" rx="25" ry="29" fill="#F4C15E" stroke={INK} strokeWidth="6" transform="rotate(-18 99 111)" />
          <circle cx="51" cy="61" r="8" fill="#FFE5E5" />
          <circle cx="109" cy="61" r="8" fill="#FFE5E5" />
          <ellipse cx="80" cy="91" rx="9" ry="35" fill="#7A6A58" />
          <path d="M75 56 Q67 37 59 37 M85 56 Q93 37 101 37" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <circle cx="59" cy="37" r="4" fill={INK} />
          <circle cx="101" cy="37" r="4" fill={INK} />
        </>
      );
    case "cake":
      return (
        <>
          <ellipse cx="80" cy="133" rx="58" ry="11" fill="#D9C6E9" stroke={INK} strokeWidth="5" />
          <path d="M34 103 Q34 86 51 86 H109 Q126 86 126 103 V126 Q126 137 113 137 H47 Q34 137 34 126Z" fill="#F3B7CA" stroke={INK} strokeWidth="6" />
          <path d="M34 100 Q48 111 63 100 Q78 111 93 100 Q108 111 126 100 L126 113 Q108 124 93 113 Q78 124 63 113 Q48 124 34 113Z" fill="#FFF0E0" stroke={INK} strokeWidth="4" />
          <rect x="72" y="57" width="17" height="38" rx="4" fill="#91C4DD" stroke={INK} strokeWidth="5" />
          <path d="M75 58 Q69 43 80 37 Q92 43 85 58Z" fill="#F7CE61" stroke={INK} strokeWidth="4" />
          <circle cx="55" cy="115" r="4" fill="#E7879D" />
          <circle cx="80" cy="119" r="4" fill="#E7879D" />
          <circle cx="104" cy="115" r="4" fill="#E7879D" />
        </>
      );
    case "orange":
      return (
        <>
          <circle cx="80" cy="89" r="49" fill="#F4A04F" stroke={INK} strokeWidth="6" />
          <ellipse cx="60" cy="74" rx="10" ry="16" fill="#FFD18E" opacity=".72" transform="rotate(24 60 74)" />
          <path d="M80 45 Q80 32 89 25" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <path d="M88 36 Q108 17 121 34 Q107 51 88 36Z" fill="#8EC27F" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <circle cx="87" cy="61" r="3" fill="#CE7B36" />
          <circle cx="62" cy="67" r="2.5" fill="#CE7B36" />
        </>
      );
    case "cheese":
      return (
        <>
          <path d="M26 111 L84 45 L140 76 L140 119 Q140 130 129 130 H37 Q26 130 26 119Z" fill="#F6CE63" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M26 111 L140 119 M84 45 L82 116 M84 45 L140 76" fill="none" stroke="#D19F43" strokeWidth="5" strokeLinejoin="round" />
          <circle cx="57" cy="104" r="8" fill="#E2AD4D" />
          <circle cx="107" cy="91" r="9" fill="#E2AD4D" />
          <circle cx="113" cy="119" r="5" fill="#E2AD4D" />
          <circle cx="70" cy="73" r="4" fill="#E2AD4D" />
        </>
      );
    case "bread":
      return (
        <>
          <path d="M27 117 Q23 79 49 59 Q82 33 122 61 Q141 77 133 115 Q131 132 113 132 H46 Q30 132 27 117Z" fill="#D9A66B" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M47 70 Q39 86 43 105 M73 56 Q62 75 67 100 M99 56 Q89 78 95 100 M121 76 Q115 91 118 108" fill="none" stroke="#F3D4A0" strokeWidth="7" strokeLinecap="round" />
          <path d="M34 116 Q66 107 94 116 Q115 123 129 115" fill="none" stroke="#BD8857" strokeWidth="5" strokeLinecap="round" opacity=".65" />
        </>
      );
    case "milk":
      return (
        <>
          <path d="M55 48 H103 L99 66 Q112 87 108 131 Q108 143 95 143 H65 Q51 143 51 130 Q48 88 60 66Z" fill="#F7FBFD" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M56 95 H105 V119 Q90 125 75 119 Q63 125 55 118Z" fill="#8FC2E6" />
          <rect x="51" y="36" width="55" height="17" rx="7" fill="#6BA5D0" stroke={INK} strokeWidth="6" />
          <path d="M76 100 Q89 107 99 100" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity=".8" />
          <circle cx="79" cy="130" r="6" fill="#D4EAF6" />
        </>
      );
    case "rooster":
      return (
        <>
          <path d="M102 133 Q138 120 133 89 Q119 102 98 100" fill="#F3B768" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M70 57 L60 35 L83 45 L91 23 L105 45 L123 31 L119 62" fill="#EF7F77" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <ellipse cx="88" cy="96" rx="43" ry="46" fill="#F9E6B4" stroke={INK} strokeWidth="6" />
          <path d="M44 92 L27 101 L45 108Z" fill="#EFA04E" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M69 119 Q73 134 63 137" fill="none" stroke="#EF7F77" strokeWidth="6" strokeLinecap="round" />
          <circle cx="67" cy="86" r="7" fill="#3F3A4A" />
          <circle cx="69" cy="83" r="2.4" fill="#FFF" />
          <circle cx="54" cy="107" r="7" fill="#F1A0A6" opacity=".55" />
          <path d="M79 133 L74 147 M98 131 L103 147" stroke="#E59B4D" strokeWidth="5" strokeLinecap="round" />
        </>
      );
    case "car":
      return (
        <>
          <path d="M33 92 L45 63 Q49 54 61 54 H99 Q109 54 116 63 L132 92Z" fill="#83B8E5" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <rect x="22" y="88" width="118" height="40" rx="19" fill="#F09172" stroke={INK} strokeWidth="6" />
          <path d="M51 63 L42 84 H77 V63Z" fill="#DCF1FB" stroke={INK} strokeWidth="4" />
          <path d="M86 63 V84 H119 L110 63Z" fill="#DCF1FB" stroke={INK} strokeWidth="4" />
          <circle cx="52" cy="129" r="17" fill="#5D5867" stroke={INK} strokeWidth="6" />
          <circle cx="112" cy="129" r="17" fill="#5D5867" stroke={INK} strokeWidth="6" />
          <circle cx="52" cy="129" r="6" fill="#D7D1E2" />
          <circle cx="112" cy="129" r="6" fill="#D7D1E2" />
          <circle cx="127" cy="101" r="6" fill="#F8E4A2" />
        </>
      );
    case "carrot":
      return (
        <>
          <path d="M49 51 L109 55 Q116 91 88 137 Q80 146 72 137 Q39 99 49 51Z" fill="#EE984E" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M50 53 Q37 36 43 26 Q57 31 63 53 M71 51 Q69 29 81 22 Q91 34 85 52 M93 53 Q103 36 116 35 Q114 50 104 57" fill="#7FB675" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M63 82 L80 89 M66 101 L82 107 M78 70 L88 77 M62 119 L73 123" stroke="#C9773E" strokeWidth="5" strokeLinecap="round" />
        </>
      );
    case "cloud":
      return (
        <>
          <path d="M46 113 Q18 110 23 86 Q27 67 48 68 Q55 39 84 43 Q108 32 123 61 Q147 58 151 85 Q153 108 130 114Z" fill="#E7F3F6" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M58 129 Q80 138 102 129" fill="none" stroke="#A5CDD9" strokeWidth="6" strokeLinecap="round" />
        </>
      );
    case "cookie":
      return (
        <>
          <path d="M81 32 C112 29 137 52 131 82 C143 95 132 124 111 128 C94 148 58 139 46 118 C24 108 22 73 44 63 C47 43 61 34 81 32Z" fill="#E8B77F" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <circle cx="65" cy="66" r="9" fill="#8C5D47" />
          <circle cx="98" cy="68" r="8" fill="#8C5D47" />
          <circle cx="91" cy="105" r="10" fill="#8C5D47" />
          <circle cx="57" cy="105" r="7" fill="#8C5D47" />
          <circle cx="114" cy="87" r="6" fill="#8C5D47" />
        </>
      );
    case "elephant":
      return (
        <>
          <ellipse cx="42" cy="83" rx="30" ry="38" fill="#AEBCCB" stroke={INK} strokeWidth="6" transform="rotate(-15 42 83)" />
          <ellipse cx="118" cy="83" rx="30" ry="38" fill="#AEBCCB" stroke={INK} strokeWidth="6" transform="rotate(15 118 83)" />
          <circle cx="80" cy="83" r="47" fill="#BAC8D6" stroke={INK} strokeWidth="6" />
          <path d="M81 105 Q74 116 80 134 Q82 148 67 143 Q57 139 60 128" fill="#BAC8D6" stroke={INK} strokeWidth="8" strokeLinecap="round" />
          <circle cx="64" cy="79" r="7" fill="#3F3A4A" />
          <circle cx="96" cy="79" r="7" fill="#3F3A4A" />
          <circle cx="66" cy="76" r="2" fill="#FFF" />
          <circle cx="98" cy="76" r="2" fill="#FFF" />
          <ellipse cx="58" cy="96" rx="8" ry="5" fill="#EB9A9A" opacity=".55" />
          <ellipse cx="102" cy="96" rx="8" ry="5" fill="#EB9A9A" opacity=".55" />
        </>
      );
    case "fish":
      return (
        <>
          <path d="M48 84 Q68 43 109 52 Q129 58 137 83 Q128 112 105 118 Q66 125 48 84Z" fill="#7CC8CF" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M128 84 L153 60 Q148 86 153 112Z" fill="#F1AC66" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M73 59 Q86 42 98 57" fill="#F1AC66" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <circle cx="69" cy="78" r="8" fill="#3F3A4A" />
          <circle cx="72" cy="75" r="2.5" fill="#FFF" />
          <path d="M56 91 Q64 99 72 92" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M92 70 Q110 84 93 102" fill="none" stroke="#B3E4E4" strokeWidth="5" strokeLinecap="round" />
          <circle cx="106" cy="64" r="4" fill="#B8E5E1" />
        </>
      );
    case "flower":
      return (
        <>
          <path d="M80 82 Q78 113 82 145" fill="none" stroke="#6BA56A" strokeWidth="8" strokeLinecap="round" />
          <path d="M80 116 Q52 97 42 115 Q57 135 80 126Z" fill="#8DBD7B" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M82 128 Q103 108 117 122 Q107 142 83 138Z" fill="#8DBD7B" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          {Array.from({ length: 6 }, (_, i) => {
            const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
            return <ellipse key={i} cx={80 + Math.cos(a) * 28} cy={67 + Math.sin(a) * 28} rx="19" ry="25" fill="#F19BAF" stroke={INK} strokeWidth="5" transform={`rotate(${(a * 180) / Math.PI + 90} ${80 + Math.cos(a) * 28} ${67 + Math.sin(a) * 28})`} />;
          })}
          <circle cx="80" cy="67" r="19" fill="#F6CE63" stroke={INK} strokeWidth="5" />
        </>
      );
    case "hat":
      return (
        <>
          <path d="M44 102 Q36 66 59 42 Q82 63 76 102Z" fill="#8EAFD6" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <rect x="33" y="97" width="94" height="17" rx="8" fill="#F1B558" stroke={INK} strokeWidth="6" />
          <ellipse cx="80" cy="117" rx="56" ry="15" fill="#F1B558" stroke={INK} strokeWidth="6" />
          <path d="M44 101 H86" stroke="#E27D7D" strokeWidth="9" strokeLinecap="round" />
        </>
      );
    case "heart":
      return <path d="M80 134 C52 113 22 92 26 61 C29 36 58 28 80 52 C102 28 131 36 134 61 C138 92 108 113 80 134Z" fill="#EF8AA0" stroke={INK} strokeWidth="6" strokeLinejoin="round" />;
    case "house":
      return (
        <>
          <path d="M26 79 L80 31 L134 79Z" fill="#EB826F" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M40 77 H120 V135 H40Z" fill="#F7D699" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <rect x="70" y="100" width="24" height="35" rx="4" fill="#83B6CD" stroke={INK} strokeWidth="5" />
          <rect x="47" y="88" width="17" height="19" rx="3" fill="#D6EFF5" stroke={INK} strokeWidth="4" />
          <rect x="97" y="88" width="17" height="19" rx="3" fill="#D6EFF5" stroke={INK} strokeWidth="4" />
          <path d="M113 47 V27 H126 V61" fill="#E99C71" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <circle cx="81" cy="116" r="2.5" fill={INK} />
        </>
      );
    case "leaf":
      return (
        <>
          <path d="M39 123 Q31 57 67 33 Q106 25 126 41 Q133 94 94 119 Q67 136 39 123Z" fill="#8CC17B" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M43 122 Q69 86 112 52 M62 94 L61 67 M79 78 L103 82" fill="none" stroke="#588B5A" strokeWidth="5" strokeLinecap="round" />
        </>
      );
    case "moon":
      return (
        <>
          <path d="M102 25 C62 30 38 68 51 104 C65 142 115 148 139 116 C108 121 83 101 83 72 C83 53 91 37 102 25Z" fill="#F6D16A" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <circle cx="70" cy="76" r="9" fill="#EABF55" />
          <circle cx="91" cy="112" r="6" fill="#EABF55" />
          <path d="M121 41 L124 50 L133 53 L124 56 L121 65 L118 56 L109 53 L118 50Z" fill="#FFF0AF" />
        </>
      );
    case "nest":
      return (
        <>
          <path d="M24 97 Q37 132 80 139 Q123 132 136 97 Q119 110 80 110 Q41 110 24 97Z" fill="#C89362" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M32 103 Q53 118 78 118 M48 110 Q73 125 99 120 M90 114 Q111 114 128 101 M58 128 Q81 134 102 129" fill="none" stroke="#E7BB8A" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="62" cy="91" rx="19" ry="23" fill="#F6F0E3" stroke={INK} strokeWidth="5" transform="rotate(-18 62 91)" />
          <ellipse cx="99" cy="93" rx="19" ry="23" fill="#E8F4F2" stroke={INK} strokeWidth="5" transform="rotate(15 99 93)" />
          <circle cx="58" cy="88" r="3" fill="#4C4854" />
          <circle cx="103" cy="90" r="3" fill="#4C4854" />
        </>
      );
    case "pear":
      return (
        <>
          <path d="M80 49 C64 51 63 71 55 84 C37 109 52 135 80 136 C108 135 123 109 105 84 C97 71 96 51 80 49Z" fill="#CADB7F" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M80 49 Q79 37 87 30" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <path d="M86 39 Q103 24 113 37 Q102 52 86 39Z" fill="#8BBB75" stroke={INK} strokeWidth="5" />
          <circle cx="65" cy="110" r="9" fill="#E4EBA7" opacity=".7" />
        </>
      );
    case "rainbow":
      return (
        <>
          <path d="M25 123 A55 55 0 0 1 135 123" fill="none" stroke="#EF8889" strokeWidth="14" strokeLinecap="round" />
          <path d="M39 123 A41 41 0 0 1 121 123" fill="none" stroke="#F3BE5B" strokeWidth="14" strokeLinecap="round" />
          <path d="M53 123 A27 27 0 0 1 107 123" fill="none" stroke="#7FBE84" strokeWidth="14" strokeLinecap="round" />
          <path d="M67 123 A13 13 0 0 1 93 123" fill="none" stroke="#73B3DB" strokeWidth="14" strokeLinecap="round" />
          <ellipse cx="27" cy="129" rx="18" ry="11" fill="#EAF4F5" stroke={INK} strokeWidth="5" />
          <ellipse cx="133" cy="129" rx="18" ry="11" fill="#EAF4F5" stroke={INK} strokeWidth="5" />
        </>
      );
    case "rocket":
      return (
        <>
          <path d="M80 22 C102 37 113 62 103 103 H57 C47 62 58 37 80 22Z" fill="#F3F1EB" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M58 87 Q38 97 37 126 Q55 118 63 105Z" fill="#EC8879" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M102 87 Q122 97 123 126 Q105 118 97 105Z" fill="#EC8879" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <circle cx="80" cy="66" r="16" fill="#9FD1EA" stroke={INK} strokeWidth="6" />
          <circle cx="76" cy="61" r="4" fill="#EAF8FF" />
          <path d="M66 104 Q80 121 94 104 L90 121 Q80 131 70 121Z" fill="#F5B255" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
          <path d="M72 126 Q80 148 88 126" fill="#F18C61" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        </>
      );
    case "star":
      return <path d="M80 24 L97 61 L138 66 L108 94 L116 135 L80 115 L44 135 L52 94 L22 66 L63 61Z" fill="#F5C75D" stroke={INK} strokeWidth="6" strokeLinejoin="round" />;
    case "sun":
      return (
        <>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <path key={i} d={`M${80 + Math.cos(a) * 50} ${80 + Math.sin(a) * 50} L${80 + Math.cos(a) * 63} ${80 + Math.sin(a) * 63}`} stroke="#F3B552" strokeWidth="9" strokeLinecap="round" />;
          })}
          <circle cx="80" cy="80" r="42" fill="#F8CF65" stroke={INK} strokeWidth="6" />
          <circle cx="65" cy="76" r="5" fill="#69523D" />
          <circle cx="95" cy="76" r="5" fill="#69523D" />
          <path d="M66 94 Q80 107 94 94" fill="none" stroke="#B47844" strokeWidth="5" strokeLinecap="round" />
          <circle cx="56" cy="91" r="6" fill="#EE9B8D" opacity=".55" />
          <circle cx="104" cy="91" r="6" fill="#EE9B8D" opacity=".55" />
        </>
      );
    case "tree":
      return (
        <>
          <path d="M72 83 L70 136 Q80 144 90 136 L88 83Z" fill="#B5825B" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <circle cx="53" cy="71" r="31" fill="#7DB77B" stroke={INK} strokeWidth="6" />
          <circle cx="107" cy="71" r="31" fill="#7DB77B" stroke={INK} strokeWidth="6" />
          <circle cx="80" cy="46" r="34" fill="#8CC682" stroke={INK} strokeWidth="6" />
          <circle cx="80" cy="80" r="32" fill="#8CC682" stroke={INK} strokeWidth="6" />
          <circle cx="66" cy="45" r="7" fill="#B4DC9F" />
          <circle cx="102" cy="72" r="5" fill="#A7D493" />
        </>
      );
    case "umbrella":
      return (
        <>
          <path d="M25 83 Q32 34 80 30 Q128 34 135 83 Q117 72 104 83 Q92 72 80 83 Q68 72 56 83 Q43 72 25 83Z" fill="#EC8B9B" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
          <path d="M80 30 Q59 51 56 83 M80 30 Q101 51 104 83" fill="none" stroke="#F7C1CA" strokeWidth="5" />
          <path d="M80 82 V133 Q80 146 66 143 Q56 140 57 130" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <circle cx="80" cy="28" r="5" fill={INK} />
        </>
      );
    case "cat":
    case "duck":
    case "owl":
    case "whale":
    case "frog":
    case "bear":
    case "rabbit":
      return null;
    default:
      return null;
  }
};

/** Original, consistent vector illustrations used across the games. */
const ObjectIcon: React.FC<{ name: ObjectName; className?: string; title?: string }> = ({ name, className, title }) => {
  const buddy = BUDDY_OBJECTS[name];
  return (
    <svg viewBox="0 0 160 160" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
      {buddy ? (
        <svg x="4" y="4" width="152" height="152" viewBox="0 0 200 200">
          <BuddyFace type={buddy} />
        </svg>
      ) : (
        <>
          <ellipse cx="80" cy="143" rx="45" ry="6" fill="#594A3C" opacity=".09" />
          {content(name)}
        </>
      )}
    </svg>
  );
};

export default ObjectIcon;
