import React, { useState, useRef, useEffect } from "react";
import { Animated, Platform } from "react-native";
import Svg, {
  Defs,
  RadialGradient,
  Stop,
  LinearGradient,
  Ellipse,
  G,
  Path,
  Circle,
} from "react-native-svg";

export default function Nemo({ size = 100, happy = false }) {
  const [blink, set] = useState(false),
    y = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let timer;
    const tick = setInterval(() => {
      set(true);
      timer = setTimeout(() => set(false), 170);
    }, 3900);
    const swim = Animated.loop(
      Animated.sequence(
        [-5, 0].map((toValue) =>
          Animated.timing(y, {
            toValue,
            duration: 1400,
            useNativeDriver: Platform.OS !== "web",
          }),
        ),
      ),
    );
    swim.start();
    return () => {
      swim.stop();
      clearInterval(tick);
      clearTimeout(timer);
    };
  }, []);
  return (
    <Animated.View
      style={{
        width: size,
        height: size * 0.84,
        transform: [{ translateY: y }],
      }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 240 202">
        <Defs>
          <RadialGradient id="body" cx="37%" cy="22%" r="79%">
            <Stop stopColor="#a4faff" />
            <Stop offset=".38" stopColor="#4cd7ff" />
            <Stop offset=".76" stopColor="#229bf8" />
            <Stop offset="1" stopColor="#2351d3" />
          </RadialGradient>
          <LinearGradient id="fin" x2=".2" y2="1">
            <Stop stopColor="#61e5ff" />
            <Stop offset="1" stopColor="#1862ed" />
          </LinearGradient>
          <RadialGradient id="tummy" cx=".45" cy=".35" r=".7">
            <Stop stopColor="white" />
            <Stop offset=".68" stopColor="#ebffff" />
            <Stop offset="1" stopColor="#8fd6ff" />
          </RadialGradient>
        </Defs>
        <Ellipse
          cx="121"
          cy="184"
          rx="77"
          ry="8"
          fill="#073fa7"
          opacity=".17"
        />
        <G rotation="-7" origin="120,110">
          <Path
            d="M150 132Q198 148 206 109Q180 102 187 75Q209 76 214 95Q225 77 239 84Q238 110 218 113Q215 164 142 165Z"
            fill="url(#fin)"
          />
          <Path
            d="M47 123C16 117 -3 136 7 144Q28 157 55 140"
            fill="url(#fin)"
          />
          <Path
            d="M23 108C23 61 56 32 104 32C159 32 193 73 189 122C185 159 150 179 104 179C59 179 22 157 23 108Z"
            fill="url(#body)"
          />
          <Path
            d="M25 124C49 143 55 115 92 115C127 115 145 146 182 143C153 194 42 189 25 124"
            fill="url(#tummy)"
          />
          <Path
            d="M156 126C176 112 208 136 203 144C196 155 163 154 153 137"
            fill="url(#fin)"
          />
          <Path
            d="M54 61Q65 49 84 47"
            stroke="white"
            opacity=".63"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <Circle cx="44" cy="73" r="4" fill="white" opacity=".57" />
          {[55, 129].map((x) => (
            <G key={x}>
              <Ellipse
                cx={x + (x === 55 ? -10 : 10)}
                cy="116"
                rx="10"
                ry="5.4"
                fill="#ff95b7"
              />
              {blink || happy ? (
                <Path
                  d={"M" + (x - 8) + " 102q8 -14 16 0"}
                  fill="none"
                  stroke="#0b2051"
                  strokeLinecap="round"
                  strokeWidth="5"
                />
              ) : (
                <>
                  <Ellipse cx={x} cy="97" rx="10" ry="13" fill="#0c2456" />
                  <Circle cx={x - 2} cy="92" r="4" fill="white" />
                  <Circle cx={x + 3} cy="102" r="2" fill="#84caff" />
                </>
              )}
            </G>
          ))}
          <Path
            d="M79 106Q92 111 105 106C104 128 81 128 79 106"
            fill="#102251"
          />
          <Path d="M84 117Q91 111 100 117Q92 126 84 117" fill="#ff7498" />
          <Path
            d="M99 28C89 8 70 24 71 10C73 -3 98 5 99 28M106 25C107 2 132 0 131 11C130 21 114 12 106 25"
            fill="#74edff"
          />
        </G>
      </Svg>
    </Animated.View>
  );
}
export function Ocean() {
  return (
    <Svg
      style={{ position: "absolute", width: "100%", height: "100%" }}
      viewBox="0 0 600 260"
      preserveAspectRatio="none"
    >
      <Path
        d="M0 190Q155 114 321 170T600 92V260H0"
        fill="#a1eeff"
        opacity=".16"
      />
      <Path
        d="M0 120C190 242 333 222 600 139V260H0"
        fill="#1838cb"
        opacity=".21"
      />
      <Path
        d="M0 247C178 205 370 272 600 185V260H0"
        fill="#3acfff"
        opacity=".28"
      />
      {[
        [355, 58, 8],
        [524, 34, 5],
        [554, 58, 11],
        [315, 122, 4],
        [548, 168, 6],
        [374, 31, 3],
        [329, 85, 3],
      ].map(([x, y, r]) => (
        <Circle
          key={x}
          cx={x}
          cy={y}
          r={r}
          stroke="#ffffff88"
          strokeWidth="1.3"
          fill="#ffffff22"
        />
      ))}
    </Svg>
  );
}
