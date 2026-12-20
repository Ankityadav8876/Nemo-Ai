import React, { useState } from "react";
import * as Picker from "expo-document-picker";
import { sumAmounts, formatMoney } from "../../shared/finance";
import { RecordEditor } from "../components/RecordEditor";
import { View, Image } from "react-native";
import { panel, muted } from "../theme";
import { Title, AppText, Button, Link } from "../components/controls";
import { FileUp } from "lucide-react-native";
import { apiRequest } from "../services/api";
import { TransactionRow } from "../components/TransactionRow";

export function StatementImportScreen({
  token,
  workspace,
  saveWorkspace,
  back,
  setError,
  runTask,
  scrollToTop,
}) {
  const [file, setFile] = useState(),
    [result, setResult] = useState(),
    [editing, setEditing] = useState();
  const rows = result?.entries || [];
  async function pickStatement() {
    const r = await Picker.getDocumentAsync({
      type: "application/pdf",
      copyToCacheDirectory: true,
    });
    if (!r.canceled) {
      setFile(r.assets[0]);
      setResult(null);
    }
  }
  const total = sumAmounts(rows.filter((x) => x.category === "Income"));
  if (editing)
    return (
      <RecordEditor
        kind="Transaction"
        item={editing}
        commitRecord={(x) => {
          setResult({
            ...result,
            entries: rows.map((r) => (r === editing ? x : r)).filter(Boolean),
          });
          setEditing(null);
          scrollToTop();
        }}
        cancel={() => setEditing(null)}
        setError={setError}
      />
    );
  return (
    <View style={panel}>
      <Title>Import bank statement</Title>
      <AppText tint={muted}>
        Choose an unlocked, text-based PDF up to 8 MB. We read the first 40
        pages. Check every row for errors and duplicates.
      </AppText>
      <Button soft onPress={() => runTask(pickStatement)} Icon={FileUp}>
        {file ? "Change PDF" : "Select PDF"}
      </Button>
      {file && (
        <AppText>
          {file.name} · {Math.round(file.size / 1024)} KB
        </AppText>
      )}
      {file && !result && (
        <Button
          onPress={() =>
            runTask(
              async () => setResult(await apiRequest("statement", token, file)),
              "Uploading and reading your statement…",
            )
          }
        >
          Upload and preview
        </Button>
      )}
      {result && (
        <>
          {result.preview && (
            <Image
              source={{ uri: result.preview }}
              resizeMode="contain"
              style={{ width: "100%", height: 250 }}
            />
          )}
          <Title>{rows.length} transactions found</Title>
          <AppText>
            Income {formatMoney(total)} · Expenses{" "}
            {formatMoney(sumAmounts(rows) - total)}
          </AppText>
          <AppText tint={muted}>
            Tap a transaction to edit or remove it.
          </AppText>
          {rows.map((x) => (
            <TransactionRow
              key={x.id}
              item={x}
              onPress={() => {
                setEditing(x);
                scrollToTop();
              }}
            />
          ))}
          <Button
            disabled={!rows.length}
            onPress={() =>
              saveWorkspace(
                { ...workspace, entries: [...rows, ...workspace.entries] },
                back,
              )
            }
          >
            Import reviewed transactions
          </Button>
        </>
      )}
      <Link onPress={back}>Cancel</Link>
    </View>
  );
}
