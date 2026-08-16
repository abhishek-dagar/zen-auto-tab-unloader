const DEFAULTS = {
    enabled: true,
  
    // Stored internally in minutes.
    timeoutMinutes: 10,
  
    timeoutUnit: "minutes",
  
    skipPinned: true,
  
    skipAudible: true,
  
    checkIntervalMinutes: 1
  };
  
  async function load() {
    const settings =
      await browser.storage.local.get(DEFAULTS);
  
    document.getElementById("enabled").checked =
      settings.enabled;
  
    document.getElementById("timeout").value =
      settings.timeoutUnit === "hours"
        ? settings.timeoutMinutes / 60
        : settings.timeoutMinutes;
  
    document.getElementById("timeoutUnit").value =
      settings.timeoutUnit;
  
    document.getElementById("skipPinned").checked =
      settings.skipPinned;
  
    document.getElementById("skipAudible").checked =
      settings.skipAudible;
  
    document.getElementById("checkInterval").value =
      settings.checkIntervalMinutes;
  }
  
  async function save() {
    const value =
      Number(
        document.getElementById("timeout").value
      );
  
    const unit =
      document.getElementById("timeoutUnit").value;
  
    let timeoutMinutes;
  
    if (unit === "hours") {
      timeoutMinutes = value * 60;
    } else {
      timeoutMinutes = value;
    }
  
    timeoutMinutes = Math.max(
      1,
      timeoutMinutes
    );
  
    const settings = {
      enabled:
        document.getElementById("enabled").checked,
  
      timeoutMinutes,
  
      timeoutUnit: unit,
  
      skipPinned:
        document.getElementById("skipPinned").checked,
  
      skipAudible:
        document.getElementById("skipAudible").checked,
  
      checkIntervalMinutes:
        Math.max(
          1,
          Number(
            document.getElementById("checkInterval").value
          ) || 1
        )
    };
  
    await browser.storage.local.set(settings);
  
    const status =
      document.getElementById("status");
  
    status.textContent = "Saved ✓";
  
    setTimeout(() => {
      status.textContent = "";
    }, 2000);
  }
  
  document
    .getElementById("save")
    .addEventListener("click", save);
  
  load();