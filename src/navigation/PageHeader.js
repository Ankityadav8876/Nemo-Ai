import React from "react";
import { dateKey } from "../../shared/finance";
import { View } from "react-native";
import { between, row, blue, white, line, muted } from "../theme";
import {
  Touchable,
  AppText,
  Title,
  Button,
  IconButton,
  Link,
} from "../components/controls";
import {
  ArrowLeft,
  ChevronLeft,
  CalendarDays,
  ChevronRight,
  Plus,
  Bell,
  Settings,
} from "lucide-react-native";

export function PageHeader({
  month,
  setMonth,
  layout,
  page,
  navigate,
  backAction,
  openEditor,
  name,
  token,
}) {
  const { width, isCompact, isDesktop } = layout;
  const isDashboard = page === "Overview";
  const isChat = page === "Ask Nemo";
  function changeMonth(by) {
    const m = new Date(month + "-01T12:00:00");
    m.setMonth(m.getMonth() + by);
    setMonth(dateKey(m).slice(0, 7));
  }
  const dateLabel = new Date(month + "-01T12:00:00").toLocaleDateString(
    "en-IN",
    { month: isCompact ? "short" : "long", year: "numeric" },
  );
  if (backAction)
    return (
      <View style={between}>
        <Touchable onPress={backAction.onPress} style={row}>
          <ArrowLeft color={blue} size={18} />
          <AppText tint={blue}>{backAction.label}</AppText>
        </Touchable>
        <Title>Nemo</Title>
      </View>
    );
  const period = (
    <View
      style={[
        row,
        {
          backgroundColor: white,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: line,
          gap: 3,
          paddingHorizontal: 3,
        },
      ]}
    >
      <Touchable
        label="Previous month"
        style={{ padding: 10 }}
        onPress={() => changeMonth(-1)}
      >
        <ChevronLeft size={16} color={muted} />
      </Touchable>
      <Touchable
        style={[row, { gap: 6 }]}
        onPress={() => setMonth(dateKey().slice(0, 7))}
      >
        <CalendarDays size={16} color={blue} />
        <AppText size={13} weight={700}>
          {dateLabel}
        </AppText>
      </Touchable>
      <Touchable
        label="Next month"
        style={{ padding: 10 }}
        onPress={() => changeMonth(1)}
      >
        <ChevronRight size={16} color={muted} />
      </Touchable>
    </View>
  );
  const add = (
    <Button
      onPress={() => openEditor("Transaction")}
      Icon={Plus}
      style={{ minHeight: 40, paddingHorizontal: 13 }}
    >
      {isCompact ? "Add" : "Add transaction"}
    </Button>
  );
  const showMonthPicker =
    isDashboard || isChat || page === "Budgets" || page === "Transactions";
  return (
    <View style={{ gap: 17 }}>
      <View style={between}>
        <View style={{ gap: 4, flexShrink: 1 }}>
          <Title size={isCompact ? 24 : 29}>
            {isDashboard ? "Hi, " + name.split(" ")[0] + " 👋" : page}
          </Title>
          {isDashboard && (
            <AppText tint={muted} size={isCompact ? 12 : 14}>
              {isCompact && !token
                ? "Demo workspace"
                : "Here’s your financial overview"}
            </AppText>
          )}
        </View>
        <View style={row}>
          {!isCompact && showMonthPicker && period}
          {!isCompact && showMonthPicker && !isChat && add}
          <IconButton
            label="Notifications"
            Icon={Bell}
            onPress={() => navigate("Notifications")}
          />
          {!isDesktop && (
            <IconButton
              label="Settings"
              Icon={Settings}
              onPress={() => navigate("Settings")}
            />
          )}
        </View>
      </View>
      {isCompact && showMonthPicker && (
        <View style={between}>
          {period}
          {isChat ? null : add}
          {!token && isDashboard && width >= 365 && (
            <Link onPress={() => navigate("Login")}>Sign in</Link>
          )}
        </View>
      )}
    </View>
  );
}
