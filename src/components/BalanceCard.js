import React, { useState } from "react";
import { useWindowDimensions, View } from "react-native";
import { formatMoney } from "../../shared/finance";
import { LinearGradient } from "expo-linear-gradient";
import Nemo, { Ocean } from "./Nemo";
import { Touchable, AppText } from "./controls";
import { row, white, fill, center } from "../theme";
import { EyeOff, Eye, ArrowDownLeft, ArrowUpRight } from "lucide-react-native";

export function BalanceCard({ summary, navigate, isWide }) {
  const [hidden, hide] = useState(false),
    { width } = useWindowDimensions();
  const small = width < 470,
    compact = isWide && width < 1170;
  const size = small ? 124 : compact ? 145 : 192;
  const display = (x) => (hidden ? "•••••" : formatMoney(x));
  return (
    <LinearGradient
      colors={["#1848d9", "#306ffa", "#50b8ff"]}
      start={{ x: 0, y: 1 }}
      end={{ x: 1, y: 0 }}
      style={{
        borderRadius: 25,
        overflow: "hidden",
        padding: small ? 20 : 26,
        minHeight: small ? 220 : 243,
        justifyContent: "space-between",
      }}
    >
      <Ocean />
      <Touchable
        label="Chat with Nemo"
        onPress={() => navigate("Ask Nemo")}
        style={{
          position: "absolute",
          right: small ? 8 : 23,
          top: small ? 15 : 4,
        }}
      >
        <Nemo size={size} />
      </Touchable>
      <View style={{ alignSelf: "flex-start", gap: 6 }}>
        <Touchable onPress={() => hide(!hidden)} style={row}>
          <AppText tint="#f1f7ff" size={15}>
            Available balance
          </AppText>
          {hidden ? (
            <EyeOff color={white} size={17} />
          ) : (
            <Eye color={white} size={17} />
          )}
        </Touchable>
        <AppText
          size={small ? 34 : compact ? 38 : 46}
          weight={800}
          tint={white}
          style={{ letterSpacing: -1.6, maxWidth: small ? 188 : 300 }}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {display(summary.balance)}
        </AppText>
        <AppText tint="#daebff" size={12}>
          Income minus expenses
        </AppText>
      </View>
      <View
        style={[
          row,
          { paddingTop: 18, borderTopWidth: 1, borderColor: "#ffffff45" },
        ]}
      >
        {[true, false].map((inc, i) => {
          const Icon = inc ? ArrowDownLeft : ArrowUpRight;
          return (
            <View
              key={i}
              style={[
                row,
                fill,
                i === 1 && {
                  borderLeftWidth: 1,
                  borderColor: "#ffffff45",
                  paddingLeft: small ? 12 : 24,
                },
              ]}
            >
              <View
                style={[
                  center,
                  {
                    width: 34,
                    height: 34,
                    backgroundColor: "#ffffff33",
                    borderRadius: 13,
                  },
                ]}
              >
                <Icon color={inc ? "#a2ffe3" : "#ffded5"} size={21} />
              </View>
              <View>
                <AppText tint="#e1ecff" size={12}>
                  {inc ? "Income" : "Expenses"}
                </AppText>
                <AppText tint={white} weight={800} size={small ? 16 : 19}>
                  {display(inc ? summary.income : summary.spent)}
                </AppText>
              </View>
            </View>
          );
        })}
      </View>
    </LinearGradient>
  );
}
