const adCounts = {};

chrome.runtime.onInstalled.addListener(async () => {
  const { adblockEnabled } = await chrome.storage.local.get("adblockEnabled");
  if (adblockEnabled === undefined) {
    await chrome.storage.local.set({ adblockEnabled: true });
  }
  if (adblockEnabled === false) {
    await chrome.declarativeNetRequest.updateEnabledRulesets({
      disableRulesetIds: ["ads"],
    });
  }
});

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "adCount") {
    const tabId = sender.tab?.id;
    if (tabId) {
      adCounts[tabId] = (adCounts[tabId] || 0) + msg.count;
    }
    return;
  }
  if (msg.type === "getAdCount") {
    sendResponse({ count: adCounts[msg.tabId] || 0 });
    return true;
  }
});
