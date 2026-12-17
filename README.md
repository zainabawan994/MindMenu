# MenuMind: AI Restaurant Menu Intelligence

MenuMind is a Chrome Extension Manifest V3 app for restaurant menu management, dish profitability, competitor price tracking, ingredient costs, and practical menu suggestions. It uses plain HTML, CSS, and JavaScript, with no build step or external runtime dependencies.

## Features

- Overview dashboard with revenue potential, costs, margins, and menu health
- Add, edit, delete, search, filter, and categorize dishes
- Recipe-based cost, gross profit, and profit-margin calculations
- Central ingredient prices with automatic recalculation across dishes
- Manual competitor price tracking and reviewed webpage extraction
- Rule-based suggestions generated from actual restaurant data
- Optional connection to your own backend AI endpoint, without embedding API keys in the extension
- Local persistence through `chrome.storage.local`
- JSON data export, validated JSON import, and sample data reset
- Responsive popup and full dashboard interfaces

## Install in Google Chrome

1. Open `chrome://extensions` in Google Chrome.
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked**.
4. Select this `MenuMind` folder, the folder containing `manifest.json`.
5. Pin **MenuMind** from Chrome's Extensions menu if desired.
6. Click the MenuMind toolbar icon, then select **Open Dashboard**.

After source-code changes, click the extension's reload button on `chrome://extensions`, then reopen the popup or dashboard.

## Test the extension

1. **Load sample data:** The first launch includes a sample restaurant, menu, recipes, ingredients, and competitor prices.
2. **Popup:** Confirm that menu count, average margin, ingredient count, and suggestions are shown. Select **Open Dashboard**.
3. **Overview:** Check summary cards, best and least profitable dishes, category performance, and priority suggestions.
4. **My Menu:** Search and filter dishes. Add a dish with one or more recipe rows, edit it, verify calculated cost, and delete a test dish. Form validation rejects missing names, invalid prices, and incomplete ingredient rows.
5. **Profit Analysis:** Confirm that ingredient cost, total cost, gross profit, margin, and food-cost percentage are shown for each dish. Sort the table and review best/worst highlights.
6. **Ingredient Costs:** Edit an ingredient price and save it. Open **Profit Analysis** and **My Menu** to verify that all dishes using that ingredient have recalculated costs and profits automatically. The extension stores recipes by ingredient ID, so no duplicated recipe cost data needs updating.
7. **Competitor Prices:** Add a manual competitor price. Try an invalid or negative price and confirm that validation stops it. Compare matching menu dishes and price differences. Delete a test entry when finished.
8. **Webpage extraction:** Open a supported HTTP/HTTPS restaurant menu page, click the MenuMind icon, and select **Extract menu**. The content script identifies likely menu item cards, prices, headings, and restaurant name without scraping unrelated pages. Review every extracted row, edit names/prices, remove bad rows, select a competitor name, and choose **Save reviewed prices**. Nothing is saved before this review step.
9. **AI Suggestions:** Review suggestions for underpriced dishes, low margins, high food costs, missing recipes, category pricing, and competitor price differences. These are generated from current data and change when prices or costs change. Without a configured backend, the complete rule-based engine remains active and no AI feature is broken.
10. **Persistence:** Make a change, close the popup and dashboard, restart Chrome, and reopen the extension. Data remains in `chrome.storage.local`.
11. **Data tools:** Use Settings in the dashboard to export JSON, import a valid MenuMind backup, update restaurant/currency settings, and restore sample data.

## How calculations work

All monetary calculations are rounded to two decimal places at presentation. Internal line costs remain based on the entered price and recipe quantity.

- Ingredient line cost = recipe quantity × current price per unit
- Total dish cost = sum of ingredient line costs
- Gross profit = selling price − total dish cost
- Profit margin = gross profit ÷ selling price × 100
- Food-cost percentage = total dish cost ÷ selling price × 100
- Average margin = arithmetic mean of available dishes with a selling price above zero

The extension warns about zero selling prices, missing ingredients, and negative margins. It does not silently treat these as healthy values.

## AI behavior and API-key safety

The default suggestion engine is local and rule-based. It uses actual selling prices, recipe quantities, current ingredient prices, profit margins, food-cost percentages, and matching competitor prices. No API key is required, and all suggestions remain usable offline.

For generative AI, enter **your own backend proxy URL** under Dashboard → Settings. The extension sends a compact menu-data payload to that URL with `POST` and expects JSON:

```json
{
  "suggestions": [
    {
      "title": "Review pricing",
      "detail": "Explanation grounded in the supplied data.",
      "priority": "high",
      "category": "pricing"
    }
  ]
}
```

Store provider API keys only on your backend (for example, in server environment variables). Do not put keys in extension JavaScript, HTML, CSS, `manifest.json`, content scripts, screenshots, or source control. The extension only stores the proxy URL. The backend should validate input, enforce authentication and rate limits, protect secrets, and return a clear error when unavailable. If a request fails or times out, MenuMind automatically uses local suggestions.

## Web extraction notes

Chrome prevents content scripts from accessing `chrome://` pages, the Chrome Web Store, browser-internal pages, and many extension pages. Open a normal restaurant website instead. MenuMind uses conservative heuristics around visible elements with prices, which works on many simple menu pages. Some highly dynamic sites require users to scroll to load content first or use manual entry. Extracted rows are intentionally treated as untrusted candidates: nothing is stored until the user reviews and confirms it.

## File organization

```text
MenuMind/
├── manifest.json
├── background.js
├── content/content-script.js
├── shared/
│   ├── calculations.js
│   ├── sample-data.js
│   ├── storage.js
│   └── suggestions.js
├── dashboard/
│   ├── dashboard.html
│   ├── dashboard.css
│   └── dashboard.js
├── popup/
│   ├── popup.html
│   ├── popup.css
│   └── popup.js
└── icons/
```

## Permissions

- `storage`: persists restaurant data locally.
- `activeTab`: gives temporary access to the current tab after the user clicks Extract menu.
- `scripting`: injects the extractor only when extraction is requested.
- `tabs`: identifies the current tab for extraction.
- `contextMenus`: adds an optional right-click action to review visible menu data.
- HTTP/HTTPS host access: allows the content script to run on supported public restaurant pages when requested by the user. The extension does not automatically collect or transmit browsing history.

## Troubleshooting

- **Extraction cannot start:** Use a regular `http://` or `https://` page, reload the page, then click Extract menu. Chrome Web Store and browser-internal pages are restricted.
- **No candidates found:** Scroll down to load lazy content and retry, or use manual competitor entry.
- **Data did not change:** Reload the extension after source changes. Check for validation messages in the active form.
- **Import failed:** Use a JSON export created by MenuMind and retain the `restaurant`, `categories`, `ingredients`, `dishes`, and `competitors` fields.
- **Suggestions are rule-based:** This is expected unless a valid own backend URL is configured in Settings.

## Privacy

MenuMind stores restaurant data locally using Chrome Storage. It does not require an account and does not automatically upload menu, competitor, browsing, or restaurant data. The optional AI proxy request occurs only when the user explicitly selects AI refresh after configuring a backend.
