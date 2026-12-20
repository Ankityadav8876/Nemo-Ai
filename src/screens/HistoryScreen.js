import React from "react";
import { View } from "react-native";
import { panel, row, fill, red } from "../theme";
import { Link, AppText, Touchable, IconButton } from "../components/controls";
import { Trash2 } from "lucide-react-native";

export function HistoryScreen({
  navigate,
  workspace,
  setThreadId,
  scrollToBottom,
  saveWorkspace,
  threadId,
}) {
  return (
    <View style={panel}>
      <Link onPress={() => navigate("Ask Nemo")}>Back to chat</Link>
      {!workspace.threads.length && <AppText>No conversations yet.</AppText>}
      {workspace.threads.map((conversation) => (
        <View key={conversation.id} style={row}>
          <Touchable
            style={fill}
            onPress={() => {
              setThreadId(conversation.id);
              navigate("Ask Nemo");
              scrollToBottom();
            }}
          >
            <AppText weight={800}>{conversation.messages[0].text}</AppText>
          </Touchable>
          <IconButton
            Icon={Trash2}
            tint={red}
            label="Delete chat"
            onPress={() =>
              saveWorkspace(
                {
                  ...workspace,
                  threads: workspace.threads.filter((x) => x !== conversation),
                },
                () => {
                  if (conversation.id === threadId) setThreadId(null);
                },
              )
            }
          />
        </View>
      ))}
    </View>
  );
}
