// Clic sur l'icône : agrandit la vidéo, re-clic : remet la page normale.
const api = chrome;

const badge = (tabId, on) => {
  api.action.setBadgeBackgroundColor({ tabId, color: "#6366f1" }).catch(() => {});
  api.action.setBadgeText({ tabId, text: on ? "ON" : "" }).catch(() => {});
};

api.action.onClicked.addListener(async (tab) => {
  try {
    const [res] = await api.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"], injectImmediately: true });
    badge(tab.id, res?.result === true);
  } catch (_) {
    badge(tab.id, false);
  }
});

// La vidéo a disparu de la page : le script s'est désactivé tout seul.
api.runtime.onMessage.addListener((msg, sender) => {
  if (msg === "focus-off" && sender.tab) badge(sender.tab.id, false);
});

// Nouvelle page : plus rien d'actif.
api.tabs.onUpdated.addListener((tabId, info) => {
  if (info.status === "loading") badge(tabId, false);
});
