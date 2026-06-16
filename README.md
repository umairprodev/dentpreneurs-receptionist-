# Dentpreneurs AI Receptionist Demo

**Built for Dr. Adam Persky & Dr. Silva Battaglin**  
Dentpreneurs · SmileSketchVegas · Diamond Dentistry · UNLV School of Dental Medicine

---

## Overview

A premium, client-ready AI receptionist demo showcasing how Dentpreneurs can respond to every new patient enquiry instantly — 24/7 — across cosmetic dentistry and sleep dentistry. The live chat widget walks patients through personalised intake flows and updates a real-time lead summary panel.

---

## Project Structure

```
dentpreneurs-ai-receptionist-demo/
│
├── index.html          ← Main landing page (all sections)
├── README.md           ← This file
│
├── css/
│   └── style.css       ← All styles (design tokens, components, responsive)
│
├── js/
│   └── script.js       ← Chat engine, all conversation flows, lead panel logic
│
└── assets/             ← Place any custom images or logos here
```

---

## How to Run Locally

### Option 1 — Open directly in browser
Just double-click `index.html`. All features work without a server.

### Option 2 — VS Code Live Server (recommended)
1. Install the [Live Server extension](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) in VS Code
2. Open the `dentpreneurs-ai-receptionist-demo/` folder in VS Code
3. Right-click `index.html` → **Open with Live Server**
4. The demo opens at `http://127.0.0.1:5500`

Live Server auto-refreshes on every file save — ideal for customisation.

---

## Deploy on Netlify (Drag & Drop — Free)

1. Go to [netlify.com](https://netlify.com) and create a free account
2. From your Netlify dashboard, drag the entire `dentpreneurs-ai-receptionist-demo/` folder onto the page
3. Netlify instantly deploys and gives you a live URL (e.g. `dentpreneurs-ai.netlify.app`)
4. Optional: click **Domain settings** to connect a custom domain

That's it — no build step, no server required.

---

## Deploy on Vercel

1. Install the Vercel CLI:
   ```bash
   npm install -g vercel
   ```
2. Navigate into the project folder:
   ```bash
   cd dentpreneurs-ai-receptionist-demo
   ```
3. Run:
   ```bash
   vercel
   ```
4. Follow the prompts — Vercel detects this as a static site and deploys automatically
5. Your live URL is shown in the terminal (e.g. `dentpreneurs-ai.vercel.app`)

Alternatively, push the folder to a GitHub repo and connect it to Vercel via the dashboard for automatic deploys on every push.

---

## Customisation Guide

### 1. Change Practice Names or Doctor Names

Open `index.html` and find-and-replace:
- `Dentpreneurs` — your practice group name
- `Dr. Adam Persky` — primary doctor name
- `Dr. Silva Battaglin` — secondary doctor name
- `SmileSketchVegas` — brand name
- `Diamond Dentistry` — clinic name
- `UNLV School of Dental Medicine` — institution name

Then open `js/script.js` and update the same names inside the bot message strings (search for `Dr.` or `Dentpreneurs`).

---

### 2. Change Brand Colors

All colors are CSS custom properties in `css/style.css` inside the `:root {}` block:

```css
:root {
  --navy:       #0B1B3A;   /* Deep navy — main brand color      */
  --gold:       #C9A84C;   /* Soft gold — accent color           */
  --gold-light: #E8C97A;   /* Gold highlight                     */
  --blue:       #2563EB;   /* Clean blue — secondary accent      */
  --white:      #FFFFFF;   /* White                              */
  --bg-light:   #F8F9FC;   /* Page background                    */
  --slate:      #64748B;   /* Body text / muted                  */
}
```

Change any hex value to update the color everywhere it's used.

---

### 3. Add or Change Services

To add a new top-level chat option:

1. Open `js/script.js`
2. Find `const welcomeOptions = [...]`
3. Add a new entry:
   ```js
   { icon: '🦷', label: 'I need Invisalign', flow: 'invisalign' },
   ```
4. Create a matching flow function:
   ```js
   async function flowInvisalign() {
     state.flow = 'invisalign';
     updateLead({ interest: 'Invisalign', type: 'Cosmetic' });
     await appendMsg('user', 'I need Invisalign');
     await showTyping(1000);
     await appendMsg('bot', 'Great! Tell me more about your alignment goals...');
     // ... continue with collectContact() and confirmation
   }
   ```
5. Add a case in the `handleOption` switch:
   ```js
   case 'invisalign': return flowInvisalign();
   ```

---

### 4. Customise Chat Script / Bot Responses

Every bot message is a string inside the flow functions in `js/script.js`. Search for `appendMsg('bot',` to find and edit any response. HTML formatting is supported inside message strings (e.g. `<strong>`, `<br>`).

---

### 5. Add a Logo

1. Place your logo file in `/assets/` (e.g. `assets/logo.svg`)
2. In `index.html`, find the `.nav-logo` div:
   ```html
   <div class="nav-logo">🦷</div>
   ```
3. Replace with:
   ```html
   <div class="nav-logo">
     <img src="assets/logo.svg" alt="Dentpreneurs logo" width="28" height="28" />
   </div>
   ```

---

### 6. Connect to a Real Backend

To send lead data to a CRM, email, or webhook on lead capture, add your API call inside `js/script.js` in the `showAlert()` call or at the point where `status: 'New Lead Captured'` is set. Example using Zapier webhook:

```js
fetch('https://hooks.zapier.com/hooks/catch/YOUR_HOOK_ID/', {
  method: 'POST',
  body: JSON.stringify(state.lead)
});
```

---

## Tech Stack

- **HTML5** — semantic, accessible markup
- **CSS3** — custom properties, Flexbox, Grid, animations
- **Vanilla JavaScript** — no frameworks, no dependencies
- **Google Fonts** — Cormorant Garamond (display) + Inter (body)
- **Bootstrap Icons** — icon set via CDN

No build tools, no npm, no backend required.

---

## Browser Support

Tested and working in:
- Chrome 100+
- Safari 15+
- Firefox 100+
- Edge 100+
- iOS Safari 15+
- Android Chrome 100+

---

## License

This demo was built exclusively for Dentpreneurs / Dr. Adam Persky / Dr. Silva Battaglin. Not for redistribution without written permission.
