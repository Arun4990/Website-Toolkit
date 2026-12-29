
(() => {
  if (globalThis.__websiteToolkitInstalled) return;
  globalThis.__websiteToolkitInstalled = true;

  let mode = null;
  let tooltip = null;
  let highlighted = null;
  let previousOutline = "";

  function showTooltip(text) {
    if (!tooltip) {
      tooltip = document.createElement("div");

      Object.assign(tooltip.style, {
        position: "fixed",
        zIndex: "2147483647",
        top: "12px",
        left: "50%",
        transform: "translateX(-50%)",
        background: "#171717",
        color: "#fff",
        padding: "11px 16px",
        borderRadius: "8px",
        font: "12px Arial",
        boxShadow: "0 4px 20px #0004",
        pointerEvents: "none",
        maxWidth: "90vw"
      });

      document.documentElement.appendChild(tooltip);
    }

    tooltip.textContent = text;
  }

  function stopInspector() {
    mode = null;

    if (highlighted) {
      highlighted.style.outline = previousOutline;
      highlighted = null;
    }

    tooltip?.remove();
    tooltip = null;

    document.removeEventListener("mousemove", onMove, true);
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("keydown", onKeyDown, true);
  }

  function onKeyDown(event) {
    if (event.key === "Escape") stopInspector();
  }

  function onMove(event) {
    if (!mode) return;

    const element = document.elementFromPoint(
      event.clientX,
      event.clientY
    );

    if (!element || element === tooltip) return;

    const style = getComputedStyle(element);

    if (mode === "FONT") {
      if (highlighted !== element) {
        if (highlighted) {
          highlighted.style.outline = previousOutline;
        }

        highlighted = element;
        previousOutline = element.style.outline;
        element.style.outline = "2px solid #6366f1";
      }

      showTooltip(
        `${style.fontFamily} · ${style.fontSize} · ${style.fontWeight}`
      );
    }

    if (mode === "COLOR") {
      showTooltip(
        `Background: ${style.backgroundColor} | Text: ${style.color}`
      );
    }
  }

  function rgbToHex(color) {
    const match = color.match(
      /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/
    );

    if (!match) return null;

    return "#" + match.slice(1, 4)
      .map(value => Math.max(0, Math.min(255, Math.round(Number(value))))
        .toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
  }

  function onClick(event) {
    if (!mode) return;

    const element = document.elementFromPoint(
      event.clientX,
      event.clientY
    );

    if (!element || element === tooltip) return;

    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();

    const style = getComputedStyle(element);

    if (mode === "COLOR") {
      let color = style.backgroundColor;

      if (color === "transparent" ||
          color === "rgba(0, 0, 0, 0)") {
        color = style.color;
      }

      const hex = rgbToHex(color);

      if (hex) {
        chrome.runtime.sendMessage({
          action: "COLOR_SELECTED",
          color: hex
        });
      }
    }

    if (mode === "FONT") {
      chrome.runtime.sendMessage({
        action: "FONT_SELECTED",
        font: {
          family: style.fontFamily,
          size: style.fontSize,
          weight: style.fontWeight,
          lineHeight: style.lineHeight,
          letterSpacing: style.letterSpacing
        }
      });
    }

    stopInspector();
  }

  function startInspector(nextMode) {
    stopInspector();
    mode = nextMode;

    showTooltip(
      nextMode === "FONT"
        ? "Hover over text and click to inspect. ESC to cancel."
        : "Click an element to capture its color. ESC to cancel."
    );

    document.addEventListener("mousemove", onMove, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKeyDown, true);
  }

  chrome.runtime.onMessage.addListener(message => {
    if (message.action === "START_COLOR_PICKER") {
      startInspector("COLOR");
    }

    if (message.action === "START_FONT_PICKER") {
      startInspector("FONT");
    }
  });
})();
