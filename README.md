# BoloDukaan – voice-first assistant for kirana shops

Speak in Hindi, Marathi, Tamil, Telugu, Gujarati, Bengali or English. Sales, udhaar, expenses and stock update automatically.

## Run it
1. Install Node.js 18 or newer.
2. In this folder run:  `node server.js`   (Windows: `node server.js` in Command Prompt)
3. Open http://localhost:3000 in **Chrome** (voice recognition needs Chrome or Edge).

### Turn on AI understanding (optional, recommended)
Any phrasing in any language, several actions in one sentence, item-wise sales and prices.
Set your Anthropic API key before starting:
- Mac/Linux: `ANTHROPIC_API_KEY=sk-ant-... node server.js`
- Windows (PowerShell): `$env:ANTHROPIC_API_KEY="sk-ant-..."; node server.js`
Without a key the app still works using the built-in keyword parser.
Optional: `BD_MODEL` changes the model (default `claude-haiku-5-5`), `PORT` changes the port.

### Cloud backup / sync
In the app, type a shop code (long and hard to guess, e.g. `sharma-kirana-4821`) and tap Connect.
Use the same code on another phone to see the same books. The newest change wins. Data is stored in `data/<code>.json` on the server.

## Use on a phone
Run the server on a PC or deploy it (Render, Railway, Fly.io, any VPS). Open the URL in Chrome on the phone, then menu → Add to Home screen.
Microphone access on a phone needs HTTPS (localhost is exempt), which hosting platforms provide.

## Example commands
- Aaj 500 rupaye ki sales hui
- Ramesh ne 200 rupaye udhaar liye / Ramesh ne 100 wapas diye
- Rice ka stock kam ho raha hai
- Das kilo rice aaya, 50 rupaye kilo   (AI: adds stock with price)
- Do kilo chawal 100 rupaye mein becha  (AI: sale and stock reduces)
- Aaj 150 ka kharcha

## Before real-world use
This is a prototype. Add a PIN or login to cloud sync, use a proper database, and back up `data/`.
