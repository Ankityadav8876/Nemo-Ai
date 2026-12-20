import { useState, useEffect } from "react";
import { createDemoWorkspace } from "../data/demoWorkspace";
import { apiRequest } from "../services/api";
import {
  notifyBudgetChanges,
  listenForReminders,
  scheduleReminders,
} from "../services/notifications";
import { readToken, isWeb, saveToken } from "../services/session";

export function useWorkspace({
  closeEditor,
  runTask,
  resetWorkspaceView,
  navigate,
  setError,
}) {
  const [workspace, setWorkspace] = useState(createDemoWorkspace),
    [session, setSession] = useState({}),
    [splash, setSplash] = useState(true);
  const token = session.token;
  async function persistWorkspace(data) {
    if (token) {
      const result = await apiRequest(
        "me",
        token,
        { data, revision: session.revision },
        "PUT",
      );
      setSession({ ...session, ...result });
      notifyBudgetChanges(workspace, data).catch(() => {});
    }
    setWorkspace(data);
  }
  function saveWorkspace(data, then = closeEditor) {
    return runTask(async () => {
      await persistWorkspace(data);
      then();
    });
  }
  function loadSession(result) {
    const { data, ...account } = result;
    setSession(account);
    setWorkspace(data);

    resetWorkspaceView();
    navigate(data.ready ? "Overview" : "Setup");
  }
  useEffect(() => {
    async function init() {
      try {
        const savedToken = await readToken();
        if (savedToken)
          loadSession({
            ...(await apiRequest("me", savedToken)),
            token: savedToken,
          });
        else if (!isWeb) navigate("Welcome");
      } catch {
        navigate("Login");
        setError("Please reconnect and sign in again.");
      } finally {
        setTimeout(() => setSplash(false), 850);
      }
    }
    init();
  }, []);
  useEffect(() => {
    if (token && workspace.ready) return listenForReminders(navigate);
  }, [token, workspace.ready]);
  function logout(remove = false) {
    runTask(async () => {
      if (token) {
        await apiRequest(
          remove ? "me" : "logout",
          token,
          undefined,
          remove ? "DELETE" : "POST",
        );
        await saveToken(null);
        await scheduleReminders({}).catch(() => {});
      }
      loadSession({ data: createDemoWorkspace() });

      navigate("Welcome");
    });
  }
  return {
    workspace,
    setWorkspace,
    session,
    token,
    splash,
    saveWorkspace,
    persistWorkspace,
    loadSession,
    logout,
  };
}
