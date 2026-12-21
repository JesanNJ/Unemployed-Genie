chrome.action.onClicked.addListener((tab) => {
  if (tab.id !== undefined) {
    chrome.sidePanel.open({ tabId: tab.id });
  }
});

chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});

async function getActiveTab(): Promise<chrome.tabs.Tab> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || tab.id === undefined) {
    throw new Error("No active browser tab found.");
  }
  return tab;
}

async function sendToContentScript(tabId: number, tool: string, args: Record<string, unknown>) {
  try {
    return await chrome.tabs.sendMessage(tabId, { type: "EXECUTE_TOOL", tool, args });
  } catch {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["content-script.js"],
    });
    return await chrome.tabs.sendMessage(tabId, { type: "EXECUTE_TOOL", tool, args });
  }
}

async function handleToolCall(tool: string, args: Record<string, unknown>) {
  if (tool === "navigate_to_url") {
    const tab = await getActiveTab();
    const url = String(args.url || "");
    await chrome.tabs.update(tab.id!, { url });
    return { status: "navigated", url };
  }

  if (tool === "open_tab") {
    const url = String(args.url || "");
    const created = await chrome.tabs.create({ url, active: true });
    return { status: "opened_tab", tab_id: created.id, url };
  }

  if (tool === "switch_tab") {
    if (typeof args.tab_id === "number") {
      await chrome.tabs.update(args.tab_id, { active: true });
      return { status: "switched_tab", tab_id: args.tab_id };
    }
    const query = String(args.title_contains || "").toLowerCase();
    const tabs = await chrome.tabs.query({ currentWindow: true });
    const match = tabs.find((t) => (t.title || "").toLowerCase().includes(query));
    if (!match || match.id === undefined) {
      return { error: `No tab found matching '${query}'.` };
    }
    await chrome.tabs.update(match.id, { active: true });
    return { status: "switched_tab", tab_id: match.id, title: match.title, url: match.url };
  }

  if (tool === "capture_screenshot") {
    const dataUrl = await chrome.tabs.captureVisibleTab({ format: "jpeg", quality: 60 });
    return { status: "captured", screenshot_preview_length: dataUrl.length };
  }

  const tab = await getActiveTab();
  return await sendToContentScript(tab.id!, tool, args);
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "LAYZ_TOOL_CALL") {
    handleToolCall(message.tool, message.args || {})
      .then((result) => sendResponse({ ok: true, result }))
      .catch((err) => sendResponse({ ok: false, result: { error: String(err) } }));
    return true;
  }
  return false;
});
