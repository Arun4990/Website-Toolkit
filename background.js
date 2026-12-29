
const MAX_HISTORY = 30;

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  let operation = null;

  switch (message.action) {
    case "SAVE_COLOR":
    case "COLOR_SELECTED":
      operation = saveHistory("colorHistory", message.color);
      break;

    case "SAVE_FONT":
      operation = saveHistory("fontHistory", message.font);
      break;

    case "FONT_SELECTED":
      operation = saveHistory("fontHistory", message.font);
      break;

    case "GET_HISTORY":
      operation = chrome.storage.local.get([
        "colorHistory",
        "fontHistory"
      ]);
      break;

    default:
      return;
  }

  operation.then(result => {
    sendResponse(result || { success: true });
  }).catch(error => {
    sendResponse({
      success: false,
      error: error.message
    });
  });

  return true;
});

async function saveHistory(key, item) {
  if (!item) return;

  const result = await chrome.storage.local.get(key);
  let history = result[key] || [];

  if (key === "colorHistory") {
    if (!/^#[0-9a-fA-F]{6}$/.test(item)) return;

    const value = item.toUpperCase();

    history = [
      value,
      ...history.filter(color => color !== value)
    ];
  } else {
    history = [
      item,
      ...history.filter(font =>
        !(font.family === item.family &&
          font.weight === item.weight &&
          font.size === item.size)
      )
    ];
  }

  await chrome.storage.local.set({
    [key]: history.slice(0, MAX_HISTORY)
  });

  return { success: true };
}
