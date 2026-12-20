import React from "react";
import { View } from "react-native";
import { panel, between, muted } from "../theme";
import {
  Title,
  Button,
  TextField,
  ChoiceGroup,
  AppText,
} from "../components/controls";
import { FileUp } from "lucide-react-native";
import { categories } from "../../shared/finance";
import { TransactionRow } from "../components/TransactionRow";

export function TransactionsScreen({
  summary,
  filter,
  query,
  openImport,
  token,
  setQuery,
  setFilter,
  openEditor,
}) {
  const list = summary.entries.filter(
    (transaction) =>
      (filter === "All" || filter === transaction.category) &&
      transaction.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <View style={panel}>
      <View style={between}>
        <Title>Activity</Title>
        <Button soft Icon={FileUp} onPress={openImport}>
          {token ? "Import PDF" : "Sign up to import"}
        </Button>
      </View>
      <TextField
        placeholder="Search transactions"
        value={query}
        onChange={setQuery}
      />
      <ChoiceGroup
        items={["All", "Income", ...categories]}
        value={filter}
        onChange={setFilter}
      />
      {list.map((transaction) => (
        <TransactionRow
          key={transaction.id}
          item={transaction}
          onPress={() => openEditor("Transaction", transaction)}
        />
      ))}
      {!list.length && (
        <AppText tint={muted}>No matching transactions this month.</AppText>
      )}
    </View>
  );
}
