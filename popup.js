
const $ = id => document.getElementById(id);

let currentColor = "#2563EB";
let currentFont = null;
let colorHistory = [];
let fontHistory = [];
let images = [];
let imageFilter = "all";

function sendMessage(message) {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, response => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(response);
    });
  });
}

// TABS

document.querySelectorAll(".tab").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(tab =>
      tab.classList.toggle("active", tab === button)
    );

    document.querySelectorAll(".panel").forEach(panel =>
      panel.classList.toggle("active", panel.id === button.dataset.tab)
    );
  });
});

// COLOR CONVERSION

function hexToRgb(hex) {
  const value = hex.replace("#", "");

  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16)
  };
}

function rgbToHsl(r, g, b) {
  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;

    s = l > 0.5
      ? d / (2 - max - min)
      : d / (max + min);

    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;

    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

async function updateColor(hex, save = true) {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;

  currentColor = hex.toUpperCase();

  const { r, g, b } = hexToRgb(currentColor);
  const hsl = rgbToHsl(r, g, b);

  $("colorPreview").style.background = currentColor;
  $("hexValue").textContent = currentColor;
  $("rgbValue").textContent = `rgb(${r}, ${g}, ${b})`;
  $("hslValue").textContent =
    `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;

  if (save) {
    await sendMessage({
      action: "SAVE_COLOR",
      color: currentColor
    });

    colorHistory = [
      currentColor,
      ...colorHistory.filter(c => c !== currentColor)
    ].slice(0, 30);

    renderColorHistory();
  }
}

function renderColorHistory() {
  const container = $("colorHistory");
  container.replaceChildren();

  if (!colorHistory.length) {
    container.textContent = "No saved colors yet.";
    container.className = "color-history empty-small";
    return;
  }

  container.className = "color-history";

  colorHistory.forEach(color => {
    const button = document.createElement("button");

    button.className = "color-swatch";
    button.style.background = color;
    button.title = color;
    button.setAttribute("aria-label", `Use ${color}`);

    button.addEventListener("click", () => {
      updateColor(color, false);
    });

    container.appendChild(button);
  });
}

async function copyText(text, button) {
  try {
    await navigator.clipboard.writeText(text);
    const original = button.textContent;
    button.textContent = "Copied!";

    setTimeout(() => {
      button.textContent = original;
    }, 1000);
  } catch {
    button.textContent = "Copy failed";
  }
}

$("copyHex").addEventListener("click", () =>
  copyText(currentColor, $("copyHex"))
);

document.querySelectorAll("[data-copy]").forEach(button => {
  button.addEventListener("click", () => {
    const id = button.dataset.copy;
    copyText($(id).textContent, button);
  });
});

// COLOR PICKER

$("pickPixel").addEventListener("click", async () => {
  if (!window.EyeDropper) {
    alert("Pixel picker is unavailable. Use Select Element Color instead.");
    return;
  }

  try {
    const result = await new EyeDropper().open();
    await updateColor(result.sRGBHex);
  } catch (error) {
    if (error.name !== "AbortError") {
      alert("Unable to open the pixel picker.");
    }
  }
});

async function startPageInspector(action) {
  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    if (!tab?.id) throw new Error("No active tab");

    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"]
    });

    await chrome.tabs.sendMessage(tab.id, { action });

    window.close();
  } catch {
    alert("This browser page cannot be inspected. Try a regular website.");
  }
}

$("pickElement").addEventListener("click", () =>
  startPageInspector("START_COLOR_PICKER")
);

// FONT INSPECTOR

async function updateFont(font, save = true) {
  currentFont = font;

  $("fontPreview").textContent = font.family;
  $("fontPreview").style.fontFamily = font.family;

  $("fontFamily").textContent = font.family;
  $("fontSize").textContent = font.size;
  $("fontWeight").textContent = font.weight;
  $("lineHeight").textContent = font.lineHeight;
  $("letterSpacing").textContent = font.letterSpacing;

  if (save) {
    await sendMessage({
      action: "SAVE_FONT",
      font
    });

    fontHistory = [
      font,
      ...fontHistory.filter(f =>
        !(f.family === font.family &&
          f.weight === font.weight &&
          f.size === font.size)
      )
    ].slice(0, 30);

    renderFontHistory();
  }
}

function renderFontHistory() {
  const container = $("fontHistory");
  container.replaceChildren();

  if (!fontHistory.length) {
    container.textContent = "No inspected fonts yet.";
    container.className = "font-history empty-small";
    return;
  }

  container.className = "font-history";

  fontHistory.forEach(font => {
    const button = document.createElement("button");
    button.className = "font-history-item";

    const name = document.createElement("strong");
    name.textContent = font.family;

    const info = document.createElement("span");
    info.textContent = `${font.size} · Weight ${font.weight}`;

    button.append(name, info);

    button.addEventListener("click", () => {
      updateFont(font, false);
    });

    container.appendChild(button);
  });
}

$("inspectFont").addEventListener("click", async () => {
  $("fontStatus").textContent = "Starting font inspector...";

  await startPageInspector("START_FONT_PICKER");
});

$("copyFont").addEventListener("click", () => {
  if (!currentFont) {
    alert("Inspect a font first.");
    return;
  }

  const css = [
    `font-family: ${currentFont.family};`,
    `font-size: ${currentFont.size};`,
    `font-weight: ${currentFont.weight};`,
    `line-height: ${currentFont.lineHeight};`,
    `letter-spacing: ${currentFont.letterSpacing};`
  ].join("\n");

  copyText(css, $("copyFont"));
});

$("clearColors").addEventListener("click", async () => {
  colorHistory = [];
  await chrome.storage.local.set({ colorHistory: [] });
  renderColorHistory();
});

$("clearFonts").addEventListener("click", async () => {
  fontHistory = [];
  await chrome.storage.local.set({ fontHistory: [] });
  renderFontHistory();
});

// RECEIVE INSPECTOR RESULTS

chrome.runtime.onMessage.addListener(message => {
  if (message.action === "COLOR_SELECTED") {
    updateColor(message.color);
  }

  if (message.action === "FONT_SELECTED") {
    updateFont(message.font);
    $("fontStatus").textContent = "Font inspected successfully.";
  }
});

// IMAGE SCANNER

async function scanImages() {
  $("imageList").textContent = "Scanning webpage...";

  try {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true
    });

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: async () => {
        const found = new Map();

        function addImage(url, type, alt, width, height) {
          if (!url) return;

          try {
            const parsed = new URL(url, location.href);

            if (!["http:", "https:"].includes(parsed.protocol)) {
              return;
            }

            const key = parsed.href;

            if (!found.has(key)) {
              found.set(key, {
                url: key,
                type,
                alt: alt || "Website image",
                width: Math.round(width || 0),
                height: Math.round(height || 0)
              });
            }
          } catch {}
        }

        // Normal images and picture sources
        document.querySelectorAll("img").forEach(img => {
          const url = img.currentSrc || img.src;

          if (url) {
            addImage(
              url,
              "img",
              img.alt,
              img.naturalWidth || img.width,
              img.naturalHeight || img.height
            );
          }
        });

        document.querySelectorAll("picture source").forEach(source => {
          if (source.srcset) {
            const first = source.srcset.split(",")[0].trim().split(/\s+/)[0];

            addImage(first, "img", "Picture source", 0, 0);
          }
        });

        // CSS background images
        const elements = document.querySelectorAll("*");

        for (const element of elements) {
          const background = getComputedStyle(element).backgroundImage;

          if (!background || background === "none") continue;

          const matches = background.matchAll(
            /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/g
          );

          for (const match of matches) {
            const url = (match[1] || match[2] || match[3] || "").trim();

            const rect = element.getBoundingClientRect();

            addImage(
              url,
              "background",
              element.getAttribute("aria-label") ||
                element.tagName.toLowerCase() + " background",
              rect.width,
              rect.height
            );
          }
        }

        // Try to get intrinsic image dimensions
        await Promise.all(
          Array.from(found.values()).map(item =>
            new Promise(resolve => {
              const img = new Image();

              const timeout = setTimeout(resolve, 1500);

              img.onload = () => {
                clearTimeout(timeout);

                if (img.naturalWidth) {
                  item.width = img.naturalWidth;
                  item.height = img.naturalHeight;
                }

                resolve();
              };

              img.onerror = () => {
                clearTimeout(timeout);
                resolve();
              };

              img.src = item.url;
            })
          )
        );

        return Array.from(found.values());
      }
    });

    images = results[0]?.result || [];
    renderImages();

  } catch (error) {
    $("imageList").textContent =
      "Could not scan this page. Try another website.";
  }
}

function renderImages() {
  const container = $("imageList");
  container.replaceChildren();

  const filtered = images.filter(image =>
    imageFilter === "all" || image.type === imageFilter
  );

  $("imageCount").textContent =
    `${filtered.length} images found`;

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No images found in this category.";
    container.appendChild(empty);
    return;
  }

  filtered.forEach(image => {
    const item = document.createElement("div");
    item.className = "image-item";

    const preview = document.createElement("img");
    preview.src = image.url;
    preview.alt = image.alt;
    preview.loading = "lazy";

    const info = document.createElement("div");
    info.className = "image-info";

    const name = document.createElement("strong");
    name.textContent = image.alt;

    const dimensions = document.createElement("span");
    dimensions.textContent =
      `${image.width || "?"} × ${image.height || "?"} · ${image.type}`;

    info.append(name, dimensions);

    const download = document.createElement("button");
    download.className = "download-btn";
    download.textContent = "↓ Save";

    download.addEventListener("click", () => {
      downloadImage(image.url);
    });

    item.append(preview, info, download);
    container.appendChild(item);
  });
}

async function downloadImage(url) {
  try {
    await chrome.downloads.download({
      url,
      conflictAction: "uniquify",
      saveAs: true
    });
  } catch {
    alert("Download failed. This image may be protected or inaccessible.");
  }
}

$("scanImages").addEventListener("click", scanImages);
$("refreshImages").addEventListener("click", scanImages);

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    imageFilter = button.dataset.filter;

    document.querySelectorAll(".filter").forEach(filter =>
      filter.classList.toggle("active", filter === button)
    );

    renderImages();
  });
});

// RESTORE SAVED HISTORY

async function initialize() {
  try {
    const saved = await chrome.storage.local.get([
      "colorHistory",
      "fontHistory"
    ]);

    colorHistory = saved.colorHistory || [];
    fontHistory = saved.fontHistory || [];

    renderColorHistory();
    renderFontHistory();

    if (colorHistory.length) {
      await updateColor(colorHistory[0], false);
    } else {
      await updateColor("#2563EB", false);
    }

    if (fontHistory.length) {
      await updateFont(fontHistory[0], false);
    }
  } catch (error) {
    console.error("Initialization error:", error);
  }
}

initialize();
