import React from "react";
import { apiRequest } from "../services/api";
import { getLocalReply } from "../../shared/localReply";
import { id } from "../../shared/finance";
import { View } from "react-native";
import {
  panel,
  between,
  row,
  fill,
  light,
  blue,
  bg,
  ink,
  white,
  muted,
} from "../theme";
import {
  Button,
  Link,
  AppText,
  Touchable,
  TextField,
  IconButton,
} from "../components/controls";
import { History, ArrowRight, Send } from "lucide-react-native";
import Nemo from "../components/Nemo";

export function ChatScreen({
  workspace,
  threadId,
  runTask,
  token,
  month,
  persistWorkspace,
  setThreadId,
  setQuestion,
  scrollToBottom,
  navigate,
  busy,
  name,
  question,
}) {
  const activeThread = workspace.threads.find(
    (conversation) => conversation.id === threadId,
  );
  function sendMessage(text) {
    if (!text.trim()) return;
    runTask(async () => {
      const messages = [
        ...(activeThread?.messages || []),
        { text: text.trim() },
      ];
      const result = token
        ? await apiRequest("chat", token, { messages, month })
        : { answer: getLocalReply(workspace, month, messages) };
      const conversation = {
        id: threadId || id(),
        messages: [
          ...messages,
          { text: result.answer, bot: true, model: result.model },
        ],
      };
      await persistWorkspace({
        ...workspace,
        threads: [
          conversation,
          ...workspace.threads.filter((x) => x.id !== conversation.id),
        ],
      });
      setThreadId(conversation.id);
      setQuestion("");
      scrollToBottom();
    }, "Nemo is thinking…");
  }
  return (
    <View style={panel}>
      <View style={between}>
        <Button soft Icon={History} onPress={() => navigate("History")}>
          History
        </Button>
        <Link
          onPress={() => {
            setThreadId(null);
            setQuestion("");
          }}
        >
          + New conversation
        </Link>
      </View>
      <View style={row}>
        <Nemo size={90} happy={!!busy} />
        <AppText style={fill} weight={800} size={17}>
          What would you like to know, {name.split(" ")[0]}?
        </AppText>
      </View>
      {!activeThread &&
        [
          "Where am I spending the most?",
          "How much do I have left?",
          "How can I reduce my expenses?",
          "Can I afford ₹2,000?",
        ].map((q) => (
          <Touchable
            key={q}
            style={[
              between,
              { backgroundColor: light, padding: 14, borderRadius: 14 },
            ]}
            onPress={() => sendMessage(q)}
          >
            <AppText style={fill} tint={blue}>
              {q}
            </AppText>
            <ArrowRight size={18} color={blue} />
          </Touchable>
        ))}
      {activeThread?.messages.map((m, i) => (
        <View
          key={i}
          style={{
            alignSelf: m.bot ? "flex-start" : "flex-end",
            backgroundColor: m.bot ? bg : blue,
            maxWidth: "85%",
            padding: 15,
            borderRadius: 18,
            gap: 5,
          }}
        >
          {m.bot && (
            <AppText tint={blue} size={12}>
              Nemo · {m.model ? "AI" : "Local insights"}
            </AppText>
          )}
          <AppText tint={m.bot ? ink : white} style={{ lineHeight: 22 }}>
            {m.text}
          </AppText>
        </View>
      ))}
      <View style={row}>
        <TextField
          style={fill}
          value={question}
          onChange={setQuestion}
          onSubmitEditing={() => sendMessage(question)}
          placeholder="Ask about your money…"
        />
        <IconButton
          label="Send"
          Icon={Send}
          color={blue}
          tint={white}
          onPress={() => sendMessage(question)}
        />
      </View>
      <AppText tint={muted} size={12}>
        {token
          ? "AI, when configured, uses your profile and recent records. Otherwise Nemo uses local calculations."
          : "Demo uses local calculations."}{" "}
        Check figures before acting.
      </AppText>
    </View>
  );
}
