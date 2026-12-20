import React from "react";
import { View } from "react-native";
import { panel, muted, between } from "../theme";
import {
  Title,
  AppText,
  Button,
  Link,
  Touchable,
} from "../components/controls";
import { ChevronRight, LogOut } from "lucide-react-native";

export function SettingsScreen({ name, session, token, navigate, logout }) {
  return (
    <View style={panel}>
      <Title>{name}</Title>
      <AppText tint={muted}>
        {session.email || "Demo workspace · Changes reset when you reload."}
      </AppText>
      {!token && (
        <>
          <Button onPress={() => navigate("Signup")}>Create account</Button>
          <Link onPress={() => navigate("Login")}>Sign in</Link>
        </>
      )}
      {["Profile and financial setup", "Notifications", "History"].map(
        (x, i) => (
          <Touchable
            style={between}
            key={x}
            onPress={() => navigate(i ? x : "Setup")}
          >
            <AppText weight={800}>{x}</AppText>
            <ChevronRight color={muted} size={18} />
          </Touchable>
        ),
      )}
      <Title>Privacy</Title>
      <AppText tint={muted} style={{ lineHeight: 22 }}>
        Account records and conversations are stored in MongoDB. PDFs are
        processed in memory. Voice input may use your device’s speech service.
        If a model is configured, your chat, financial profile and recent
        transactions are shared with that provider. Use sample data for this
        prototype.
      </AppText>
      {token && (
        <>
          <Button soft Icon={LogOut} onPress={() => logout()}>
            Sign out
          </Button>
          <Link onPress={() => navigate("Delete account")}>Delete account</Link>
        </>
      )}
    </View>
  );
}
