import React from "react";
import { View } from "react-native";
import { panel, row, fill, muted, red, blue } from "../theme";
import { categories, formatMoney } from "../../shared/finance";
import { Touchable, AppText, ProgressBar } from "../components/controls";
import { CategoryIcon } from "../components/TransactionRow";
import { PenLine } from "lucide-react-native";

export function BudgetsScreen({ workspace, summary, openEditor }) {
  return (
    <View style={panel}>
      {["Monthly", ...categories].map((k) => {
        let amount =
            k === "Monthly" ? workspace.budget : workspace.limits[k] || 0,
          spent =
            k === "Monthly"
              ? summary.spent
              : summary.groups.find((g) => g.name === k)?.amount || 0;
        return (
          <Touchable
            key={k}
            style={{ gap: 9 }}
            onPress={() => openEditor("Budget", { name: k, amount })}
          >
            <View style={row}>
              <CategoryIcon category={k} />
              <View style={[fill, { gap: 4 }]}>
                <AppText weight={800} size={16}>
                  {k}
                </AppText>
                <AppText tint={muted} size={12}>
                  {formatMoney(spent)} spent
                  {amount ? " of " + formatMoney(amount) : ""}
                </AppText>
              </View>
              <AppText
                size={13}
                weight={800}
                tint={amount && spent > amount ? red : blue}
              >
                {amount
                  ? formatMoney(Math.abs(amount - spent)) +
                    (spent > amount ? " over" : " left")
                  : "Set limit"}
              </AppText>
              <PenLine color={muted} size={16} />
            </View>
            {!!amount && (
              <ProgressBar
                pct={(spent / amount) * 100}
                color={spent > amount ? red : blue}
              />
            )}
          </Touchable>
        );
      })}
    </View>
  );
}
