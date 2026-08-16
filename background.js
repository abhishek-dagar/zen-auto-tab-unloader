const DEFAULTS = {
    enabled: true,
    timeoutMinutes: 10,
    skipPinned: true,
    skipAudible: true,
    checkIntervalMinutes: 1
  };
  
  const ALARM_NAME = "zen-auto-tab-unloader-check";
  const lastActive = new Map();
  
  async function getSettings() {
    return browser.storage.local.get(DEFAULTS);
  }
  
  async function initializeTabs() {
    const tabs = await browser.tabs.query({});
    const now = Date.now();
  
    for (const tab of tabs) {
      lastActive.set(tab.id, now);
    }
  }
  
  async function unloadEligibleTabs() {
    const settings = await getSettings();
  
    if (!settings.enabled) {
      return;
    }
  
    const timeoutMs =
      Math.max(1, Number(settings.timeoutMinutes)) * 60 * 1000;
  
    const now = Date.now();
  
    const tabs = await browser.tabs.query({});
  
    for (const tab of tabs) {
      if (!tab.id) continue;
  
      // Never unload the current tab.
      if (tab.active) continue;
  
      // Already unloaded.
      if (tab.discarded) continue;
  
      // Skip pinned tabs.
      if (settings.skipPinned && tab.pinned) continue;
  
      // Skip tabs playing audio.
      if (settings.skipAudible && tab.audible) continue;
  
      const inactiveSince = lastActive.get(tab.id) ?? now;
  
      const inactiveFor = now - inactiveSince;
  
      if (inactiveFor < timeoutMs) {
        continue;
      }
  
      try {
        await browser.tabs.discard(tab.id);
  
        console.log(
          `Unloaded tab ${tab.id} after ${Math.round(
            inactiveFor / 60000
          )} minutes`
        );
      } catch (error) {
        console.debug(
          `Could not unload tab ${tab.id}`,
          error
        );
      }
    }
  }
  
  function scheduleAlarm(minutes) {
    const period = Math.max(
      0.5,
      Number(minutes) || 1
    );
  
    browser.alarms.clear(ALARM_NAME).then(() => {
      browser.alarms.create(ALARM_NAME, {
        delayInMinutes: period,
        periodInMinutes: period
      });
    });
  }
  
  browser.tabs.onActivated.addListener(({ tabId }) => {
    lastActive.set(tabId, Date.now());
  });
  
  browser.tabs.onCreated.addListener((tab) => {
    lastActive.set(tab.id, Date.now());
  });
  
  browser.tabs.onRemoved.addListener((tabId) => {
    lastActive.delete(tabId);
  });
  
  browser.tabs.onUpdated.addListener((tabId, changeInfo) => {
    // Navigation means the user interacted with the tab.
    if (changeInfo.url !== undefined) {
      lastActive.set(tabId, Date.now());
    }
  });
  
  browser.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM_NAME) {
      unloadEligibleTabs();
    }
  });
  
  browser.storage.onChanged.addListener(async () => {
    const settings = await getSettings();
  
    scheduleAlarm(
      settings.checkIntervalMinutes
    );
  });
  
  async function start() {
    await initializeTabs();
  
    const settings = await getSettings();
  
    await browser.storage.local.set({
      ...DEFAULTS,
      ...settings
    });
  
    scheduleAlarm(
      settings.checkIntervalMinutes
    );
  }
  
  start();