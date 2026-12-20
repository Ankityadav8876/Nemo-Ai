import { dateKey } from "../../shared/finance";
export function useRecordEditor({
  editor,
  setEditor,
  month,
  workspace,
  saveWorkspace,
  onTransactionSaved,
  closeEditor,
  scrollToTop,
  setError,
}) {
  function openEditor(kind, item) {
    const today = dateKey();
    setEditor({
      kind,
      item: {
        date: month === today.slice(0, 7) ? today : month + "-01",
        category: "Food & dining",
        frequency: "Once",
        ...item,
      },
    });
    setError("");
    scrollToTop();
  }
  function commitRecord(record) {
    const { kind, item } = editor;
    if (kind === "Budget")
      return saveWorkspace(
        item.name === "Monthly"
          ? { ...workspace, budget: record.amount }
          : {
              ...workspace,
              limits: { ...workspace.limits, [item.name]: record.amount },
            },
      );
    const collection = kind === "Goal" ? "goals" : "entries";
    const list = item.id
      ? workspace[collection]
          .map((existing) => (existing.id === item.id ? record : existing))
          .filter(Boolean)
      : [record, ...workspace[collection]];
    saveWorkspace({ ...workspace, [collection]: list }, () => {
      if (record && collection === "entries") {
        onTransactionSaved(record.date);
      }
      closeEditor();
    });
  }
  return { openEditor, commitRecord };
}
