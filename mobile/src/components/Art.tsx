import { Image } from "react-native";
import Svg, { Circle, Ellipse, G, Path, Defs, LinearGradient, Stop } from "react-native-svg";
import { logoImage } from "./illustrations";

export function Logo({ size = 36 }) {
  return <Image source={logoImage} accessible={false} resizeMode="contain" style={{ width: size, height: size }} />;
}
export function Coin({ size = 34 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Circle cx="20" cy="21" r="19" fill="#de841a" />
      <Circle cx="20" cy="19" r="18.5" fill="#ffcf42" stroke="#ffec8c" />
      <Circle cx="20" cy="19" r="14" fill="#ffb723" stroke="#ee9917" strokeWidth="1.5" />
      <Path d="M13 24Q8 12 28 10Q30 29 15 26L24 15L12 29L10 28Z" fill="#fff4a1" />
    </Svg>
  );
}

function Star({ x, y, s = 1, color = "#ffe673" }: { x: number; y: number; s?: number; color?: string }) {
  return (
    <Path
      transform={`translate(${x} ${y}) scale(${s})`}
      fill={color}
      d="M0 -11Q1 -1 9 0Q1 1 0 11Q-1 1 -9 0Q-1 -1 0 -11"
    />
  );
}

export function ProfileLandscape() {
  return (
    <Svg width="100%" height={94} viewBox="0 0 320 94" preserveAspectRatio="none">
      <Path fill="#087950" d="M0 0H320V94H0Z" />
      <Circle cx="56" cy="39" r="28" fill="#ffffff" opacity={0.08} />
      <Circle cx="56" cy="39" r="18" fill="#ffda65" />
      <Path fill="#bff5ce" opacity={0.6}
        d="M5 46Q8 36 19 38C23 23 43 24 46 39Q60 37 63 46ZM199 28Q201 20 211 21C215 9 232 11 234 22Q243 20 246 28Z" />
      <G fill="#c4f5d2">
        <Path d="M268 73L272 35H275L279 73ZM273 35Q267 23 277 5Q279 23 273 35M273 35Q288 33 300 51Q283 47 273 35M273 35Q265 47 243 44Q260 34 273 35" />
        <Circle cx="273" cy="35" r="3" />
      </G>
      <Star x={101} y={27} s={0.7} />
      <Star x={222} y={51} s={0.55} />
      <Star x={80} y={42} s={0.35} color="#fff" />
      <Path fill="#33ae77" d="M0 60Q45 42 142 79Q254 42 320 62V94H0Z" />
      <Path fill="#91d966" d="M0 55Q88 58 161 94Q264 70 320 48V94H0Z" />
      <Path fill="#55bd66" d="M0 86Q80 58 160 90Q230 57 320 85V94H0Z" />
      <Path fill="#076847" d="M22 94Q1 86 0 67Q19 72 22 94Q17 61 32 49Q44 70 22 94Q35 72 52 76Q48 90 30 94ZM285 94Q260 91 258 75Q276 73 285 94Q275 70 290 58Q302 74 285 94Q300 70 320 70Q317 86 298 94Z" />
    </Svg>
  );
}

// Sağ kenara sabitlenen kampüs manzarası
export function CampusArt() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 360 300" preserveAspectRatio="xMaxYMax meet">
      <Defs>
        <LinearGradient id="body" x1="20%" y1="0%" x2="85%" y2="100%">
          <Stop offset="0" stopColor="#fffff5" />
          <Stop offset=".7" stopColor="#f6ffe4" />
          <Stop offset="1" stopColor="#b6e997" />
        </LinearGradient>
      </Defs>
      <Circle cx="255" cy="154" r="132" fill="#43cb88" opacity=".18" />
      <Circle cx="255" cy="154" r="113" fill="#49d796" opacity=".15" />
      <Path
        d="M53 105Q58 87 76 90C83 57 120 59 126 86Q150 83 153 105ZM260 76Q270 55 283 61C291 23 342 23 346 53Q370 48 375 76"
        fill="#91e1ae"
        opacity=".26"
      />
      <G fill="#9adeb2">
        <Path d="M299 216L304 97L308 98L315 216Z" />
        <Path d="M304 98Q299 78 312 42Q315 74 304 98M304 98Q324 100 351 134Q319 119 304 98M304 98Q293 114 248 113Q279 98 304 98" />
        <Circle cx="304" cy="98" r="5" />
      </G>
      <Path d="M13 298Q182 176 260 189Q304 158 367 158V305H13" fill="#3bac73" />
      <Path d="M-30 300Q123 263 253 188Q334 182 381 224V300Z" fill="#70c96b" />
      <Path d="M-26 309Q116 222 281 240L374 202V310Z" fill="#99da6e" />
      <G fill="#12895e">
        <Path d="M360 294Q286 204 347 145Q378 231 360 294M354 269Q347 184 295 192Q284 234 354 269" />
        <Path d="M75 276Q10 241 38 208Q78 222 75 276M72 275Q50 207 101 195Q114 228 72 275" />
      </G>
      <Ellipse cx="202" cy="259" rx="92" ry="12" fill="#5bb857" />
      <G transform="rotate(-8 201 172)" strokeLinecap="round" strokeLinejoin="round">
        <Path d="M200 128Q207 86 179 63" fill="none" stroke="#166139" strokeWidth="13" />
        <Path d="M200 128Q207 86 179 63" fill="none" stroke="#99d945" strokeWidth="7" />
        <Path d="M197 91Q138 101 132 39Q201 35 197 91" fill="#c3ef56" stroke="#136946" strokeWidth="3" />
        <Path d="M197 91Q191 70 147 51Q186 91 197 91" fill="#64be36" />
        <Path d="M201 101Q195 36 279 37Q274 105 201 101" fill="#94dc3c" stroke="#136946" strokeWidth="3" />
        <Path d="M201 101Q217 70 263 48Q244 83 201 101" fill="#46b741" />
        <Path d="M216 69Q232 48 255 47" stroke="#dfff77" strokeWidth="5" fill="none" />
        <G stroke="#115e41" strokeWidth="3" fill="#eefed8">
          <Ellipse cx="158" cy="237" rx="23" ry="16" transform="rotate(23 158 237)" />
          <Ellipse cx="236" cy="243" rx="22" ry="15" />
          <Path d="M135 199C89 211 77 146 99 153Q116 158 137 172ZM257 181Q302 217 280 225Q258 227 242 207" />
          <Path
            d="M118 186C118 139 161 109 202 107C245 110 279 146 279 192C279 233 240 240 196 240S118 226 118 186Z"
            fill="url(#body)"
          />
        </G>
        <G fill="#163d32">
          <Ellipse cx="156" cy="176" rx="7" ry="11" />
          <Ellipse cx="221" cy="176" rx="7" ry="11" />
          <Circle cx="154" cy="172" r="2" fill="white" />
          <Circle cx="219" cy="172" r="2" fill="white" />
          <Path d="M177 183Q189 187 201 183C199 205 179 205 177 183" />
          <Path d="M182 195Q189 188 196 195Q190 201 182 195" fill="#ff9170" />
        </G>
        <Ellipse cx="143" cy="191" rx="11" ry="6" fill="#ffb59b" />
        <Ellipse cx="235" cy="191" rx="11" ry="6" fill="#ffb59b" />
      </G>
      <Path d="M-15 307Q99 241 148 307M236 303Q292 251 380 251V305" fill="#50b860" />
      <Path
        d="M302 304Q258 259 267 249Q295 247 302 304M301 304Q283 233 328 229Q338 250 301 304M313 309Q322 264 374 265L363 303"
        fill="#158957"
      />
      <Star x={114} y={50} s={1.2} />
      <Star x={290} y={165} />
      <Star x={73} y={133} s={1.35} />
      <Star x={256} y={26} s={0.68} color="white" />
      <Star x={130} y={120} s={0.56} color="white" />
      <Circle cx="87" cy="76" r="3" fill="white" />
      <Circle cx="329" cy="142" r="3" fill="#fffba2" />
      {[63, 88, 268, 342].map((x, i) => (
        <G key={x} transform={`translate(${x} ${i % 2 ? 279 : 266})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <Circle key={a} transform={`rotate(${a})`} cx="0" cy="-5" r="4" fill="#fff" />
          ))}
          <Circle r="4" fill="#fcb62a" />
        </G>
      ))}
    </Svg>
  );
}
