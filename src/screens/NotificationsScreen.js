import React from "react";
import {
  getUpdates,
  reminders,
  scheduleReminders,
} from "../services/notifications";
import { View, Switch } from "react-native";
import { panel, between, fill, blue, muted } from "../theme";
import { Title, Touchable, AppText } from "../components/controls";
import { ChevronRight } from "lucide-react-native";
import { isWeb } from "../services/session";

export function NotificationsScreen({
  workspace,
  navigate,
  token,
  runTask,
  persistWorkspace,
}) {
  const updates = getUpdates(workspace);
  return (
    <View style={panel}>
      <Title>Updates</Title>
      {updates.map(([p, msg]) => (
        <Touchable key={msg} onPress={() => navigate(p)} style={between}>
          <AppText style={fill}>{msg}</AppText>
          <ChevronRight color={blue} />
        </Touchable>
      ))}
      {!updates.length && <AppText tint={muted}>No updates right now.</AppText>}
      <Title>Preferences</Title>
      <AppText tint={muted}>
        {isWeb || !token
          ? "In-app updates here. Sign in on a native build for device reminders."
          : "Enable reminders on this device."}
      </AppText>
      {Object.keys(reminders).map((k) => (
        <View key={k} style={between}>
          <AppText>{k}</AppText>
          <Switch
            value={!!workspace.prefs[k]}
            onValueChange={(v) =>
              runTask(async () => {
                const prefs = { ...workspace.prefs, [k]: v };
                if (token) await scheduleReminders(prefs);
                await persistWorkspace({ ...workspace, prefs });
              })
            }
          />
        </View>
      ))}
    </View>
  );
}
