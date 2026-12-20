import React from "react";
import { getMonthlyEstimate, formatMoney } from "../../shared/finance";
import { View } from "react-native";
import { panel, muted, row, blue, fill, between } from "../theme";
import {
  Title,
  AppText,
  Button,
  Touchable,
  Link,
} from "../components/controls";
import { BalanceCard } from "../components/BalanceCard";
import { Sparkles, ChevronRight } from "lucide-react-native";
import { SpendingCard } from "../components/SpendingCard";
import { TransactionRow } from "../components/TransactionRow";
import { SavingsGoals } from "./SavingsGoals";

export default function DashboardScreen({
  workspace,
  summary,
  openEditor,
  navigate,
  isWide,
}) {
  const profile = workspace.profile;
  const { expected, planned } = getMonthlyEstimate(profile);
  return (
    <View style={{ gap: 20 }}>
      {!summary.income && expected > 0 && (
        <View style={panel}>
          <Title>Monthly estimates</Title>
          <AppText>
            Expected income {formatMoney(expected)} · Planned expenses{" "}
            {formatMoney(planned)}
          </AppText>
          <AppText tint={muted}>
            Your balance only includes recorded transactions. Confirm a payment
            once it arrives.
          </AppText>
          <Button
            soft
            onPress={() =>
              openEditor("Transaction", {
                category: "Income",
                name: profile.source || "Paycheck",
                amount: profile.income || expected,
                frequency: profile.frequency || "Monthly",
              })
            }
          >
            Record income
          </Button>
        </View>
      )}
      <View style={{ flexDirection: isWide ? "row" : "column", gap: 20 }}>
        <View style={[isWide && { flex: 1.23 }, { gap: 16 }]}>
          <BalanceCard summary={summary} navigate={navigate} isWide={isWide} />
          <Touchable
            onPress={() => navigate("Ask Nemo")}
            style={[
              row,
              {
                flexGrow: 1,
                backgroundColor: "#e9efff",
                padding: 16,
                borderRadius: 19,
                borderColor: "#d9e4ff",
                borderWidth: 1,
              },
            ]}
          >
            <Sparkles color={blue} size={23} />
            <View style={[fill, { gap: 4 }]}>
              <AppText tint={blue} weight={800} size={13}>
                Nemo’s insight
              </AppText>
              <AppText tint="#334468" size={13}>
                {summary.insight}
              </AppText>
            </View>
            <ChevronRight color={blue} size={19} />
          </Touchable>
        </View>
        <SpendingCard
          workspace={workspace}
          summary={summary}
          navigate={navigate}
          isWide={isWide}
        />
      </View>
      <View
        style={{
          flexDirection: isWide ? "row" : "column",
          gap: 20,
          alignItems: "stretch",
        }}
      >
        <View style={isWide && { flex: 1.23 }}>
          <View style={panel}>
            <View style={between}>
              <Title>Recent transactions</Title>
              <Link onPress={() => navigate("Transactions")}>View all</Link>
            </View>
            {summary.entries.slice(0, 5).map((transaction) => (
              <TransactionRow
                key={transaction.id}
                item={transaction}
                onPress={() => openEditor("Transaction", transaction)}
              />
            ))}
            {!summary.entries.length && (
              <Button soft onPress={() => openEditor("Transaction")}>
                Add first transaction
              </Button>
            )}
          </View>
        </View>
        <View style={isWide && fill}>
          <SavingsGoals
            workspace={workspace}
            openEditor={openEditor}
            navigate={navigate}
            short
          />
        </View>
      </View>
    </View>
  );
}
