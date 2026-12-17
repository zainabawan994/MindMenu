import { getState } from './shared/storage.js';

const MENU_ID = 'menumind-review-visible-menu';

chrome.runtime.onInstalled.addListener(() => {
  getState().catch((error) => console.error('MenuMind initialization failed:', error));
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: 'Review visible menu with MenuMind',
      contexts: ['page', 'selection']
    });
  });
});

chrome.runtime.onStartup.addListener(() => {
  getState().catch((error) => console.error('MenuMind startup failed:', error));
});

async function extractFromTab(tabId) {
  const tab = await chrome.tabs.get(tabId);
  if (!tab?.url || !/^https?:\/\//i.test(tab.url)) {
    throw new Error('Open a regular restaurant menu webpage (HTTP or HTTPS) to extract visible menu data.');
  }

  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content/content-script.js']
    });
  } catch {
    throw new Error('Chrome blocked access to this page. Try a normal restaurant website rather than a browser or store page.');
  }

  let response;
  try {
    response = await chrome.tabs.sendMessage(tabId, { type: 'MENUMIND_EXTRACT_MENU' });
  } catch {
    throw new Error('The page did not respond. Reload the menu webpage, then try extraction again.');
  }
  if (!response?.ok) throw new Error(response?.error || 'No menu information could be extracted.');
  return response;
}

async function openReview(result) {
  await chrome.storage.local.set({ menumind_pending_extraction: result });
  await chrome.tabs.create({ url: chrome.runtime.getURL('dashboard/dashboard.html#competitors') });
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab?.id) return;
  extractFromTab(tab.id)
    .then(openReview)
    .catch(async (error) => {
      await chrome.storage.local.set({
        menumind_pending_extraction_error: {
          message: error.message || 'Menu extraction failed.',
          at: new Date().toISOString()
        }
      });
      await chrome.tabs.create({ url: chrome.runtime.getURL('dashboard/dashboard.html#competitors') });
    });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'MENUMIND_EXTRACT_TAB') {
    const tabId = Number(message.tabId);
    if (!Number.isInteger(tabId)) {
      sendResponse({ ok: false, error: 'No active browser tab was selected.' });
      return false;
    }
    extractFromTab(tabId)
      .then((result) => sendResponse({ ok: true, result }))
      .catch((error) => sendResponse({ ok: false, error: error.message || 'Menu extraction failed.' }));
    return true;
  }

  if (message?.type === 'MENUMIND_OPEN_DASHBOARD') {
    chrome.tabs.create({ url: chrome.runtime.getURL('dashboard/dashboard.html') })
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  return false;
});