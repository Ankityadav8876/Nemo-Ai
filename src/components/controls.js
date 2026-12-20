import React from "react";
import {
  ink,
  red,
  blue,
  white,
  row,
  center,
  light,
  line,
  muted,
  bg,
} from "../theme";
import { Text, Pressable, Platform, View, TextInput } from "react-native";
import * as H from "expo-haptics";

export function AppText({
  children,
  size = 14,
  tint = ink,
  weight = 600,
  style,
  ...props
}) {
  return (
    <Text
      {...props}
      style={[
        {
          fontSize: size,
          color: tint,
          fontFamily: "m" + weight,
          letterSpacing: size > 22 ? -0.9 : -0.15,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Title({ children, ...props }) {
  return (
    <AppText size={19} weight={800} {...props}>
      {children}
    </AppText>
  );
}
export function Touchable({
  children,
  onPress,
  style,
  label,
  disabled = false,
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => {
        if (Platform.OS !== "web") H.selectionAsync().catch(() => {});
        onPress?.();
      }}
      style={({ pressed, hovered }) => [
        style,
        { opacity: disabled ? 0.45 : pressed ? 0.6 : hovered ? 0.82 : 1 },
      ]}
    >
      {children}
    </Pressable>
  );
}
export function Button({
  children,
  onPress,
  Icon,
  soft,
  danger,
  style,
  disabled,
}) {
  let tint = danger ? red : soft ? blue : white;
  return (
    <Touchable
      onPress={onPress}
      disabled={disabled}
      style={[
        row,
        center,
        {
          backgroundColor: danger ? "#ffedef" : soft ? light : blue,
          paddingHorizontal: 16,
          minHeight: 45,
          borderRadius: 14,
          gap: 7,
        },
        style,
      ]}
    >
      {Icon && <Icon size={18} color={tint} />}
      <AppText weight={800} tint={tint}>
        {children}
      </AppText>
    </Touchable>
  );
}
export function Link({ children, onPress }) {
  return (
    <Touchable style={{ paddingVertical: 5 }} onPress={onPress}>
      <AppText size={13} tint={blue} weight={800}>
        {children}
      </AppText>
    </Touchable>
  );
}
export function IconButton({
  Icon,
  onPress,
  tint = ink,
  color = white,
  size = 42,
  label,
}) {
  return (
    <Touchable
      label={label}
      onPress={onPress}
      style={[
        center,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          borderWidth: color === white ? 1 : 0,
          borderColor: line,
        },
      ]}
    >
      <Icon size={20} color={tint} />
    </Touchable>
  );
}
export function TextField({
  label,
  value,
  onChange,
  numeric,
  style,
  ...props
}) {
  return (
    <View style={[{ gap: 6 }, style]}>
      {label && (
        <AppText size={13} tint={muted}>
          {label}
        </AppText>
      )}
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#8895aa"
        keyboardType={numeric ? "decimal-pad" : "default"}
        value={String(value ?? "")}
        onChangeText={onChange}
        style={{
          fontSize: 16,
          fontFamily: "m600",
          backgroundColor: bg,
          borderColor: line,
          borderWidth: 1,
          borderRadius: 13,
          paddingHorizontal: 14,
          height: 48,
          color: ink,
        }}
        {...props}
      />
    </View>
  );
}
export function ChoiceGroup({ items, value, onChange }) {
  return (
    <View style={[row, { gap: 7, flexWrap: "wrap" }]}>
      {items.map((x) => (
        <Touchable
          key={x}
          onPress={() => onChange(x)}
          style={{
            paddingVertical: 9,
            paddingHorizontal: 12,
            borderRadius: 13,
            backgroundColor: x === value ? blue : bg,
          }}
        >
          <AppText tint={x === value ? white : ink} size={13}>
            {x}
          </AppText>
        </Touchable>
      ))}
    </View>
  );
}
export function ProgressBar({ pct, color = blue }) {
  return (
    <View
      style={{
        height: 9,
        borderRadius: 6,
        backgroundColor: "#edf1f8",
        overflow: "hidden",
      }}
    >
      <View
        style={{
          backgroundColor: color,
          width: Math.min(100, Math.max(0, pct || 0)) + "%",
          height: 9,
          borderRadius: 6,
        }}
      />
    </View>
  );
}
