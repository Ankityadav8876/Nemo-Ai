import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

export const isWeb = Platform.OS === "web";
export const readToken = () =>
  isWeb ? sessionStorage.getItem("nemo") : SecureStore.getItemAsync("nemo");
export function saveToken(token) {
  if (isWeb) {
    if (token) sessionStorage.setItem("nemo", token);
    else sessionStorage.removeItem("nemo");
    return;
  }
  return token
    ? SecureStore.setItemAsync("nemo", token)
    : SecureStore.deleteItemAsync("nemo");
}
