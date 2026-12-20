import React from "react";
import {
  House,
  Utensils,
  ShoppingBag,
  Car,
  Film,
  ShoppingBasket,
  Zap,
  Repeat,
  HeartPulse,
  CreditCard,
  Wallet,
  ArrowDownLeft,
} from "lucide-react-native";
import { categories, dateKey, formatMoney } from "../../shared/finance";
import { colors, blue, center, row, fill, muted, green, ink } from "../theme";
import { View } from "react-native";
import { Touchable, AppText } from "./controls";

const icons = [
  House,
  Utensils,
  ShoppingBag,
  Car,
  Film,
  ShoppingBasket,
  Zap,
  Repeat,
  HeartPulse,
  CreditCard,
  Wallet,
  ArrowDownLeft,
];
export function CategoryIcon({ category, Icon, color }) {
  let i = category === "Income" ? 11 : categories.indexOf(category),
    C = Icon || icons[i] || Wallet,
    c = color || colors[i] || blue;
  return (
    <View
      style={[
        center,
        { width: 43, height: 43, borderRadius: 15, backgroundColor: c + "18" },
      ]}
    >
      <C color={c} size={21} />
    </View>
  );
}
export function TransactionRow({ item: transaction, onPress }) {
  const income = transaction.category === "Income",
    today = dateKey(),
    date =
      transaction.date === today
        ? "Today"
        : new Date(transaction.date + "T12:00:00").toLocaleDateString("en-IN", {
            month: "short",
            day: "numeric",
          });
  return (
    <Touchable onPress={onPress} style={[row, { gap: 13 }]}>
      <CategoryIcon category={transaction.category} />
      <View style={[fill, { gap: 3 }]}>
        <AppText numberOfLines={1} weight={800} size={15}>
          {transaction.name}
        </AppText>
        <AppText size={12} tint={muted}>
          {transaction.category} · {date}
        </AppText>
      </View>
      <AppText weight={800} size={15} tint={income ? green : ink}>
        {income ? "+" : "−"}
        {formatMoney(transaction.amount)}
      </AppText>
    </Touchable>
  );
}
