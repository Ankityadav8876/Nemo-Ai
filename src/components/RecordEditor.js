import React, { useState } from "react";
import {
  TextField,
  Title,
  ChoiceGroup,
  AppText,
  Button,
  Link,
} from "./controls";
import { validAmount } from "../utils/validation";
import { dateKey, id, categories } from "../../shared/finance";
import { View } from "react-native";
import { panel, muted } from "../theme";
import { Trash2 } from "lucide-react-native";

export function RecordEditor({ item, kind, commitRecord, cancel, setError }) {
  const [draft, setDraft] = useState(item),
    goal = kind === "Goal",
    transaction = kind === "Transaction",
    income = draft.category === "Income";
  const update = (fieldName, v) => setDraft({ ...draft, [fieldName]: v });
  const field = (fieldName, label, numeric = false) => (
    <TextField
      label={label}
      numeric={numeric}
      value={draft[fieldName]}
      onChange={(v) => update(fieldName, v)}
    />
  );
  function submit() {
    if (
      !validAmount(draft.amount) ||
      ((!draft.amount || +draft.amount === 0) && kind !== "Budget")
    )
      return setError("Enter a positive amount with up to two decimal places.");
    if (kind !== "Budget" && !draft.name?.trim())
      return setError("Enter a description or name.");
    if (goal && !validAmount(draft.saved || 0))
      return setError("Check your saved amount.");
    if (
      transaction &&
      (!/^\d{4}-\d\d-\d\d$/.test(draft.date) ||
        dateKey(new Date(draft.date + "T12:00:00")) !== draft.date)
    )
      return setError("Enter a real date in YYYY-MM-DD format.");
    commitRecord({
      ...draft,
      id: draft.id || id(),
      amount: +draft.amount,
      ...(goal ? { saved: +(draft.saved || 0) } : {}),
    });
  }
  return (
    <View style={panel}>
      <Title>
        {kind === "Budget"
          ? draft.name + " budget"
          : (draft.id ? "Edit " : "Add ") + kind.toLowerCase()}
      </Title>
      {transaction && (
        <ChoiceGroup
          items={["Expense", "Income"]}
          value={income ? "Income" : "Expense"}
          onChange={(v) =>
            update("category", v === "Income" ? v : categories[1])
          }
        />
      )}
      {field("amount", goal ? "Target (₹)" : "Amount (₹)", true)}
      {kind !== "Budget" &&
        field(
          "name",
          goal ? "Goal name" : income ? "Income source" : "Description",
        )}
      {goal && field("saved", "Saved so far (₹)", true)}
      {transaction && (
        <>
          {field("date", "Date (YYYY-MM-DD)")}
          <AppText tint={muted}>
            {income ? "Pay frequency · each entry counts once" : "Category"}
          </AppText>
          <ChoiceGroup
            items={
              income
                ? ["Once", "Weekly", "Fortnightly", "Monthly", "Annually"]
                : categories
            }
            value={income ? draft.frequency : draft.category}
            onChange={(v) => update(income ? "frequency" : "category", v)}
          />
        </>
      )}
      {kind === "Budget" && (
        <AppText tint={muted}>
          This limit applies each month. Set it to zero to remove it.
        </AppText>
      )}
      <Button onPress={submit}>Save</Button>
      {draft.id && kind !== "Budget" && (
        <Button danger Icon={Trash2} onPress={() => commitRecord(null)}>
          Remove
        </Button>
      )}
      <Link onPress={cancel}>Cancel</Link>
    </View>
  );
}
