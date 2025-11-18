# Baby Firsts Tracker

Simple static site to track a baby's "firsts" — each first is a card in a carousel with a photo, date, title and description.

Usage
- Open `index.html` in your browser (no build step required).
 - Open `index.html` in your browser (no build step required). Note: modern browsers restrict `fetch()` for local files when using the `file://` protocol, so `data/firsts.json` may not load if you open the file directly.
- Click `Add First` to add a new card. You can upload a photo; it will be stored in `localStorage` as a data URL.
- Use the left/right buttons or arrow keys to navigate.

Notes
- Data is saved locally in the browser's `localStorage` under the key `babyFirsts_v1`.
- To clear data, open DevTools → Application → Local Storage and remove the key, or clear site storage.

Run a local server (recommended)
- If you have Python 3 installed, from the project folder run:

```powershell
cd 'c:\Users\jesse\PersonalProjects\Parker'
python -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

- Or with Node.js available:

```powershell
cd 'c:\Users\jesse\PersonalProjects\Parker'
npx http-server -p 8000
```

Using a local server ensures `data/firsts.json` can be fetched correctly. If you open the file directly (file://) the app will show an embedded sample set so you can still preview the UI.
