const toggle = document.getElementById("toggle");
const toggleLabel = document.getElementById("toggle-label");
const countNumber = document.getElementById("count-number");

async function updateUI() {
  const { adblockEnabled } = await chrome.storage.local.get("adblockEnabled");
  toggle.checked = adblockEnabled !== false;
  toggleLabel.textContent = toggle.checked ? "Blocking ads" : "Paused";
}

async function updateCount() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return;
  const res = await chrome.runtime.sendMessage({ type: "getAdCount", tabId: tab.id });
  countNumber.textContent = res?.count ?? 0;
}

toggle.addEventListener("change", async () => {
  const enabled = toggle.checked;
  toggleLabel.textContent = enabled ? "Blocking ads" : "Paused";
  await chrome.storage.local.set({ adblockEnabled: enabled });
  if (enabled) {
    await chrome.declarativeNetRequest.updateEnabledRulesets({
      enableRulesetIds: ["ads"],
    });
  } else {
    await chrome.declarativeNetRequest.updateEnabledRulesets({
      disableRulesetIds: ["ads"],
    });
  }
});

updateUI();
updateCount();
