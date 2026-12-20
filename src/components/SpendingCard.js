import React from "react";
import { useWindowDimensions, View } from "react-native";
import {
  colors,
  fill,
  panel,
  between,
  row,
  center,
  light,
  muted,
  red,
  blue,
} from "../theme";
import { categories, formatMoney } from "../../shared/finance";
import { Title, Link, AppText, Touchable, ProgressBar } from "./controls";
import Svg, { G, Circle } from "react-native-svg";

export function SpendingCard({ workspace, summary, navigate, isWide }) {
  const { width } = useWindowDimensions();
  const small = width < 470,
    compact = isWide && width < 1170;
  const groups = summary.groups.slice(0, 4);
  if (summary.groups.length > 4)
    groups.push({
      name: "Everything else",
      amount: summary.groups.slice(4).reduce((a, group) => a + group.amount, 0),
    });
  const color = (group) => colors[categories.indexOf(group.name)] || "#9bb0d3";
  const radius = 68,
    circumference = Math.PI * 2 * radius;
  let offset = 0;
  const chartSize = small || compact ? 126 : 158;
  const pct = workspace.budget
    ? Math.round((summary.spent / workspace.budget) * 100)
    : 0;
  return (
    <View style={isWide && fill}>
      <View
        style={[
          panel,
          isWide && { flexGrow: 1 },
          { justifyContent: "space-between", padding: small ? 18 : 22 },
        ]}
      >
        <View style={between}>
          <Title>Spending</Title>
          <Link onPress={() => navigate("Transactions")}>See details</Link>
        </View>
        <View
          style={[
            row,
            { gap: small ? 13 : 20, justifyContent: "space-evenly" },
          ]}
        >
          <View style={[center, { width: chartSize, height: chartSize }]}>
            <Svg width={chartSize} height={chartSize} viewBox="0 0 160 160">
              <G rotation="-90" origin="80,80">
                {!groups.length && (
                  <Circle
                    cx={80}
                    cy={80}
                    r={radius}
                    stroke={light}
                    strokeWidth={19}
                    fill="none"
                  />
                )}
                {groups.map((group) => {
                  const len = (group.amount / summary.spent) * circumference,
                    start = offset;
                  offset += len;
                  return (
                    <Circle
                      key={group.name}
                      cx={80}
                      cy={80}
                      r={radius}
                      stroke={color(group)}
                      fill="none"
                      strokeWidth={19}
                      strokeDasharray={[Math.max(0.01, len - 3), circumference]}
                      strokeDashoffset={-start}
                    />
                  );
                })}
              </G>
            </Svg>
            <View style={[center, { position: "absolute" }]}>
              <AppText size={12} tint={muted}>
                Total spent
              </AppText>
              <AppText size={small || compact ? 17 : 21} weight={800}>
                {formatMoney(summary.spent)}
              </AppText>
            </View>
          </View>
          <View style={[fill, { gap: 12, maxWidth: 240 }]}>
            {groups.map((group) => (
              <View key={group.name} style={[row, { gap: 6 }]}>
                <View
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 5,
                    backgroundColor: color(group),
                  }}
                />
                <AppText numberOfLines={1} size={13} tint={muted} style={fill}>
                  {group.name}
                </AppText>
                <AppText weight={800} size={13}>
                  {Math.round((group.amount / summary.spent) * 100)}%
                </AppText>
              </View>
            ))}
            {!groups.length && (
              <AppText tint={muted}>
                Your expense breakdown will appear here.
              </AppText>
            )}
          </View>
        </View>
        <Touchable onPress={() => navigate("Budgets")} style={{ gap: 9 }}>
          <View style={between}>
            <AppText weight={800}>Monthly budget</AppText>
            <AppText weight={800} tint={pct > 100 ? red : blue}>
              {workspace.budget ? pct + "% used" : "Set budget"}
            </AppText>
          </View>
          <ProgressBar pct={pct} color={pct > 100 ? red : blue} />
          <AppText tint={muted} size={13}>
            {workspace.budget
              ? formatMoney(Math.abs(summary.left)) +
                (summary.left < 0 ? " over" : " left") +
                " of " +
                formatMoney(workspace.budget)
              : "Set a spending limit for each month"}
          </AppText>
        </Touchable>
      </View>
    </View>
  );
}
