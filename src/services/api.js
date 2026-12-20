import { isWeb } from "./session";
import { File } from "expo-file-system";

export async function apiRequest(
  route,
  token,
  body,
  method = body ? "POST" : "GET",
) {
  const url =
    process.env.EXPO_PUBLIC_API_URL ||
    (isWeb && !__DEV__ ? "" : "http://localhost:4000");
  const pdf = route === "statement";
  const response = await fetch(url + "/api/" + route, {
    method,
    headers: {
      Authorization: token || "",
      "Content-Type": pdf ? "application/pdf" : "application/json",
    },
    body: pdf
      ? isWeb
        ? body.file
        : await new File(body.uri).bytes()
      : JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}
