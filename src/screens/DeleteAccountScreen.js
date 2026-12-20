import React from "react";
import { View } from "react-native";
import { panel } from "../theme";
import { AppText, Button, Link } from "../components/controls";

export function DeleteAccountScreen({ logout, navigate }) {
  return (
    <View style={panel}>
      <AppText>
        Delete your account, profile, financial records and conversations
        permanently?
      </AppText>
      <Button danger onPress={() => logout(true)}>
        Permanently delete
      </Button>
      <Link onPress={() => navigate("Settings")}>Cancel</Link>
    </View>
  );
}
