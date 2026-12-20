import React, { useState } from "react";
import { apiRequest } from "../services/api";
import { saveToken } from "../services/session";
import { View } from "react-native";
import { panel, center, muted } from "../theme";
import Nemo from "../components/Nemo";
import {
  Title,
  AppText,
  Button,
  Link,
  TextField,
} from "../components/controls";

export function AuthScreen({ runTask, page, loadSession, navigate }) {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState("");
  function authenticate() {
    runTask(async () => {
      const result = await apiRequest(
        page === "Login" ? "login" : "signup",
        null,
        { email, password },
      );
      await saveToken(result.token);
      loadSession(result);
    }, "Opening your workspace…");
  }
  return (
    <View style={panel}>
      <View style={center}>
        <Nemo size={155} />
      </View>
      <Title size={27}>
        {page === "Welcome"
          ? "Meet Nemo"
          : page === "Login"
            ? "Welcome back"
            : "Create your account"}
      </Title>
      {page === "Welcome" ? (
        <>
          <AppText tint={muted}>
            See where your paycheck goes, plan your spending and ask Nemo about
            your money.
          </AppText>
          <Button onPress={() => navigate("Signup")}>Get started</Button>
          <Link onPress={() => navigate("Login")}>
            I already have an account
          </Link>
        </>
      ) : (
        <>
          <TextField
            label="Email"
            value={email}
            onChange={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextField
            label="Password"
            value={password}
            onChange={setPassword}
            placeholder="At least 8 characters"
            secureTextEntry
            onSubmitEditing={authenticate}
          />
          <Button onPress={authenticate}>
            {page === "Login" ? "Sign in" : "Create account"}
          </Button>
          <Link onPress={() => navigate(page === "Login" ? "Signup" : "Login")}>
            {page === "Login"
              ? "Create a new account"
              : "Already registered? Sign in"}
          </Link>
        </>
      )}
    </View>
  );
}
