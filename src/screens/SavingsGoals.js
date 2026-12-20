import React from "react";
import { View } from "react-native";
import { panel, between, muted, blue, row, fill, green } from "../theme";
import {
  Title,
  Link,
  Button,
  AppText,
  Touchable,
  ProgressBar,
} from "../components/controls";
import { Plus, Plane, ShieldCheck, Target } from "lucide-react-native";
import { formatMoney } from "../../shared/finance";
import { CategoryIcon } from "../components/TransactionRow";
import Nemo from "../components/Nemo";

export function SavingsGoals({ workspace, openEditor, navigate, short }) {
  return (
    <View style={panel}>
      <View style={between}>
        <Title>Savings goals</Title>
        {short ? (
          <Link onPress={() => navigate("Goals")}>View all</Link>
        ) : (
          <Button soft Icon={Plus} onPress={() => openEditor("Goal")}>
            Add goal
          </Button>
        )}
      </View>
      {!short && (
        <AppText tint={muted}>
          Current savings ·{" "}
          {workspace.profile.savings
            ? formatMoney(workspace.profile.savings)
            : "Not set"}{" "}
          / Allocated ·{" "}
          {formatMoney(
            workspace.goals.reduce((summary, goal) => summary + goal.saved, 0),
          )}
        </AppText>
      )}
      {workspace.goals.slice(0, short ? 2 : undefined).map((goal, i) => {
        const pct = Math.round((goal.saved / goal.amount) * 100),
          color = i % 2 ? "#16b59f" : blue;
        return (
          <Touchable
            key={goal.id}
            onPress={() => openEditor("Goal", goal)}
            style={{ gap: 12, paddingVertical: 5 }}
          >
            <View style={row}>
              <CategoryIcon
                Icon={
                  /trip|travel/i.test(goal.name)
                    ? Plane
                    : /emergency/i.test(goal.name)
                      ? ShieldCheck
                      : Target
                }
                color={color}
              />
              <View style={[fill, { gap: 4 }]}>
                <AppText weight={800} size={15}>
                  {goal.name}
                </AppText>
                <AppText size={13} tint={muted}>
                  {formatMoney(goal.saved)} of {formatMoney(goal.amount)}
                </AppText>
              </View>
              <AppText tint={color} weight={800}>
                {pct}%
              </AppText>
            </View>
            <ProgressBar pct={pct} color={color} />
            {goal.saved >= goal.amount && (
              <View style={row}>
                <Nemo happy size={48} />
                <AppText tint={green}>You reached your goal!</AppText>
              </View>
            )}
          </Touchable>
        );
      })}
      {!workspace.goals.length && (
        <Button soft onPress={() => openEditor("Goal")}>
          Create a savings goal
        </Button>
      )}
    </View>
  );
}
