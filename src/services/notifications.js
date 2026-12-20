import { isWeb } from "./session";
import { Platform } from "react-native";
import { getMonthlySummary, formatMoney } from "../../shared/finance";

export const reminders = {
  "Monthly budget": "Budgets",
  "Savings goals": "Goals",
  "Spending limits": "Budgets",
  "Monthly summary": "Overview",
};
export function listenForReminders(navigate) {
  if (isWeb) return;
  const N = require("expo-notifications");
  N.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  const tap = (response) => {
    const page = response?.notification.request.content.data.page;
    if (page) navigate(page);
  };
  N.getLastNotificationResponseAsync().then(tap);
  const sub = N.addNotificationResponseReceivedListener(tap);
  return () => sub.remove();
}
export async function scheduleReminders(prefs) {
  if (isWeb) return;
  const N = require("expo-notifications");
  if (Platform.OS === "android")
    await N.setNotificationChannelAsync("default", {
      name: "Nemo",
      importance: 3,
    });
  if (
    Object.values(prefs).some(Boolean) &&
    !(await N.requestPermissionsAsync()).granted
  )
    throw Error("Allow notifications in your device settings.");
  await N.cancelAllScheduledNotificationsAsync();
  for (const [i, key] of Object.keys(reminders).entries())
    if (prefs[key] && i !== 2)
      await N.scheduleNotificationAsync({
        content: {
          title: "Nemo · " + key,
          body: [
            "Plan your spending for the month.",
            "Check your savings progress.",
            "",
            "Review last month’s activity.",
          ][i],
          data: { page: reminders[key] },
        },
        trigger: {
          type: N.SchedulableTriggerInputTypes.MONTHLY,
          day: [1, 15, 1, 1][i],
          hour: 9 + i,
          minute: 0,
        },
      });
}
export function getUpdates(workspace) {
  const { spent, groups, income } = getMonthlySummary(workspace),
    out = [];
  if (workspace.prefs["Spending limits"]) {
    if (workspace.budget && spent >= workspace.budget * 0.8)
      out.push([
        "Budgets",
        "You’ve used " +
          Math.round((spent / workspace.budget) * 100) +
          "% of your budget.",
      ]);
    groups.forEach((g) => {
      if (workspace.limits[g.name] && g.amount >= workspace.limits[g.name])
        out.push(["Budgets", g.name + " has reached its limit."]);
    });
  }
  if (workspace.prefs["Savings goals"] && workspace.goals.length)
    out.push([
      "Goals",
      "Check your progress on " + workspace.goals[0].name + ".",
    ]);
  if (workspace.prefs["Monthly summary"])
    out.push([
      "Overview",
      "This month: " +
        formatMoney(income) +
        " in, " +
        formatMoney(spent) +
        " out.",
    ]);
  if (workspace.prefs["Monthly budget"])
    out.push(["Budgets", "Review your monthly spending limits."]);
  return out;
}
export async function notifyBudgetChanges(before, after) {
  if (isWeb) return;
  const old = getUpdates(before).map((x) => x[1]);
  for (const [page, body] of getUpdates(after))
    if (page === "Budgets" && !old.includes(body) && /used|reached/.test(body))
      await require("expo-notifications").scheduleNotificationAsync({
        content: { title: "Nemo", body, data: { page } },
        trigger: null,
      });
}
