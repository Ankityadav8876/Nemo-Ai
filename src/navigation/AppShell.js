import React, { useState, useRef } from "react";
import {
  useFonts,
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from "@expo-google-fonts/manrope";
import { dateKey, getMonthlySummary } from "../../shared/finance";
import {
  useWindowDimensions,
  View,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useAsyncTask } from "../hooks/useAsyncTask";
import { useWorkspace } from "../hooks/useWorkspace";
import { useRecordEditor } from "../hooks/useRecordEditor";
import { fill, center, bg, muted, row, red, blue } from "../theme";
import Nemo from "../components/Nemo";
import { Title, AppText, Touchable } from "../components/controls";
import { RecordEditor } from "../components/RecordEditor";
import { OnboardingScreen } from "../screens/OnboardingScreen";
import { StatementImportScreen } from "../screens/StatementImportScreen";
import { AuthScreen } from "../screens/AuthScreen";
import DashboardScreen from "../screens/DashboardScreen";
import { SavingsGoals } from "../screens/SavingsGoals";
import { ChatScreen } from "../screens/ChatScreen";
import { TransactionsScreen } from "../screens/TransactionsScreen";
import { BudgetsScreen } from "../screens/BudgetsScreen";
import { HistoryScreen } from "../screens/HistoryScreen";
import { NotificationsScreen } from "../screens/NotificationsScreen";
import { DeleteAccountScreen } from "../screens/DeleteAccountScreen";
import { SettingsScreen } from "../screens/SettingsScreen";
import { NavigationMenu } from "./NavigationMenu";
import { SafeAreaView } from "react-native-safe-area-context";
import { PageHeader } from "./PageHeader";
import { X } from "lucide-react-native";

export function AppShell() {
  const [fonts, fontError] = useFonts({
    m600: Manrope_600SemiBold,
    m700: Manrope_700Bold,
    m800: Manrope_800ExtraBold,
  });
  const today = dateKey(),
    currentMonth = today.slice(0, 7);
  const [page, setPage] = useState("Overview"),
    [month, setMonth] = useState(currentMonth),
    [editor, setEditor] = useState(null);
  const [filter, setFilter] = useState("All"),
    [query, setQuery] = useState("");
  const [threadId, setThreadId] = useState(),
    [question, setQuestion] = useState(""),
    [importOrigin, setImportOrigin] = useState("Transactions");
  const ref = useRef(),
    { width } = useWindowDimensions(),
    isDesktop = width >= 880,
    isWide = width >= 1020,
    isCompact = width < 750 || (isDesktop && width < 1010);

  const scrollToTop = () => ref.current?.scrollTo({ y: 0, animated: false });
  const scrollToBottom = () =>
    setTimeout(() => ref.current?.scrollToEnd({ animated: true }), 120);
  function navigate(destination) {
    setPage(destination);
    setEditor(null);
    setError("");
    scrollToTop();
  }
  function resetWorkspaceView() {
    setThreadId(null);
    setMonth(currentMonth);
    setFilter("All");
    setQuery("");
    setQuestion("");
  }
  function closeEditor() {
    setEditor(null);
    setError("");
    scrollToTop();
  }
  const { error, setError, busy, runTask } = useAsyncTask({ scrollToTop });
  const {
    workspace,
    setWorkspace,
    session,
    token,
    splash,
    saveWorkspace,
    persistWorkspace,
    loadSession,
    logout,
  } = useWorkspace({
    closeEditor,
    runTask,
    resetWorkspaceView,
    navigate,
    setError,
  });
  const { openEditor, commitRecord } = useRecordEditor({
    editor,
    setEditor,
    month,
    workspace,
    saveWorkspace,
    closeEditor,
    scrollToTop,
    setError,
    onTransactionSaved(date) {
      setMonth(date.slice(0, 7));
      setFilter("All");
      setQuery("");
    },
  });
  const profile = workspace.profile,
    summary = getMonthlySummary(workspace, month),
    name = profile.name || "Friend";
  function openImport() {
    if (!token) return navigate("Signup");
    setImportOrigin(page);
    navigate("Import");
  }
  if (splash || (!fonts && !fontError))
    return (
      <View style={[fill, center, { backgroundColor: bg }]}>
        <Nemo happy size={184} />
        {fonts && (
          <>
            <Title size={36}>Nemo</Title>
            <AppText tint={muted}>Your personal money companion</AppText>
          </>
        )}
      </View>
    );
  const isAuthScreen = ["Welcome", "Signup", "Login"].includes(page),
    isOnboarding = page === "Setup",
    hideNavigation =
      isAuthScreen || isOnboarding || page === "Import" || !!editor;
  const isDashboard = page === "Overview",
    isChat = page === "Ask Nemo";
  function getBackAction() {
    if (editor) return { label: "Back", onPress: closeEditor };
    if (page === "Import")
      return { label: "Back", onPress: () => navigate(importOrigin) };
    if (isOnboarding && !workspace.ready)
      return { label: "Sign out", onPress: () => logout() };
    if (isOnboarding)
      return { label: "Back", onPress: () => navigate("Settings") };
    if (isAuthScreen)
      return { label: "Explore demo", onPress: () => navigate("Overview") };
    return null;
  }
  function renderScreen() {
    const props = { workspace, saveWorkspace, setError, scrollToTop };
    if (editor)
      return (
        <RecordEditor
          {...editor}
          setError={setError}
          commitRecord={commitRecord}
          cancel={closeEditor}
        />
      );
    if (isOnboarding)
      return (
        <OnboardingScreen
          {...props}
          setWorkspace={setWorkspace}
          back={() => navigate("Overview")}
          openImport={openImport}
        />
      );
    if (page === "Import")
      return (
        <StatementImportScreen
          {...props}
          runTask={runTask}
          token={token}
          back={() => navigate(importOrigin)}
        />
      );
    if (isAuthScreen)
      return (
        <AuthScreen
          runTask={runTask}
          page={page}
          loadSession={loadSession}
          navigate={navigate}
        />
      );
    if (isDashboard)
      return (
        <DashboardScreen
          {...{ workspace, summary, openEditor, navigate, isWide }}
        />
      );
    if (page === "Goals")
      return <SavingsGoals workspace={workspace} openEditor={openEditor} />;
    if (isChat)
      return (
        <ChatScreen
          workspace={workspace}
          threadId={threadId}
          runTask={runTask}
          token={token}
          month={month}
          persistWorkspace={persistWorkspace}
          setThreadId={setThreadId}
          setQuestion={setQuestion}
          scrollToBottom={scrollToBottom}
          navigate={navigate}
          busy={busy}
          name={name}
          question={question}
        />
      );
    switch (page) {
      case "Transactions":
        return (
          <TransactionsScreen
            summary={summary}
            filter={filter}
            query={query}
            openImport={openImport}
            token={token}
            setQuery={setQuery}
            setFilter={setFilter}
            openEditor={openEditor}
          />
        );
      case "Budgets":
        return (
          <BudgetsScreen
            workspace={workspace}
            summary={summary}
            openEditor={openEditor}
          />
        );
      case "History":
        return (
          <HistoryScreen
            navigate={navigate}
            workspace={workspace}
            setThreadId={setThreadId}
            scrollToBottom={scrollToBottom}
            saveWorkspace={saveWorkspace}
            threadId={threadId}
          />
        );
      case "Notifications":
        return (
          <NotificationsScreen
            workspace={workspace}
            navigate={navigate}
            token={token}
            runTask={runTask}
            persistWorkspace={persistWorkspace}
          />
        );
      case "Delete account":
        return <DeleteAccountScreen logout={logout} navigate={navigate} />;
      default:
        return (
          <SettingsScreen
            name={name}
            session={session}
            token={token}
            navigate={navigate}
            logout={logout}
          />
        );
    }
  }
  const menu = (
    <NavigationMenu
      isDesktop={isDesktop}
      navigate={navigate}
      page={page}
      name={name}
      session={session}
      token={token}
    />
  );
  return (
    <SafeAreaView style={[fill, { backgroundColor: bg }]}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={[fill, { flexDirection: isDesktop ? "row" : "column" }]}
      >
        {isDesktop && !hideNavigation && menu}
        <ScrollView
          ref={ref}
          style={fill}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            alignItems: "center",
            paddingHorizontal: isCompact ? 15 : isDesktop ? 32 : 22,
            paddingTop: isCompact ? 20 : 32,
            paddingBottom: 50,
          }}
        >
          <View
            style={{
              width: "100%",
              maxWidth: hideNavigation ? 540 : isDashboard ? 1220 : 810,
              gap: isCompact ? 18 : 26,
            }}
          >
            <PageHeader
              layout={{ width, isDesktop, isCompact }}
              month={month}
              setMonth={setMonth}
              page={page}
              navigate={navigate}
              backAction={getBackAction()}
              openEditor={openEditor}
              name={name}
              token={token}
            />
            {renderScreen()}
          </View>
        </ScrollView>
        {!isDesktop && !hideNavigation && menu}
        {!!error && (
          <Touchable
            onPress={() => setError("")}
            style={[
              row,
              {
                position: "absolute",
                top: 12,
                alignSelf: "center",
                backgroundColor: "#ffe9eb",
                borderRadius: 16,
                padding: 16,
                maxWidth: "95%",
                zIndex: 6,
              },
            ]}
          >
            <AppText tint={red} style={{ flexShrink: 1 }}>
              {error}
            </AppText>
            <X color={red} />
          </Touchable>
        )}
        {!!busy && (
          <View
            style={[
              center,
              {
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "#ffffffcc",
                gap: 10,
              },
            ]}
          >
            <Nemo size={90} happy />
            <ActivityIndicator color={blue} />
            <AppText>{busy}</AppText>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
