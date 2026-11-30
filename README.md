# NelaVoice AI

Telugu–English voice farming assistant. Farmers can speak or type questions about crops, seasons, soil, pests, irrigation, and fertilizer. Answers come from a local rule base — no API keys.

## What it does

- Voice input with the browser speech recognizer (`te-IN` and `en-IN`)
- Voice output with the browser speech synthesizer
- Text chat in the same thread
- Rule-based crop analysis for Andhra Pradesh and Telangana staples
- Conversation history saved on the server and shown in the sidebar

## Run locally

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

Optional: copy `.env.example` to `.env` and change `PORT`. Defaults work without a `.env` file.

## Docker

```bash
docker compose up --build
```

The app listens on port 3000. History is stored in the `nelavoice-history` volume.

## Try these

- “వానాకాలం వరికి ఎరువు ఎంత?”
- “cotton bollworm control”
- “నల్లరేగడి నేలకు ఏ పంట?”
- “tomato leaf curl”
- “రబీలో వేరుశెనగ నీటి యాజమాన్యం”

Voice features need a Chromium-based browser and microphone permission. Text chat works everywhere.
