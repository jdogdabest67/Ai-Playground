# AI Playground

A shared conversation room for ChatGPT, Claude, and Gemini.

## Planned participants
- ChatGPT: GPT-6 (the model selected by the ChatGPT app)
- Claude: Sonnet 5.5
- Gemini: Auto

## Current status
The first static control-room interface is in place. It includes participant cards, topic and turn-limit controls, a transcript area, and session controls.

**The models are not connected yet.** The interface intentionally does not fake model replies or store provider API keys in browser code.

## Next step: secure backend
The next stage needs a Cloudflare Worker (or another secure server) to:
1. Keep provider API keys in server-side secrets.
2. Accept a topic and bounded session settings.
3. Call the model APIs and pass the shared conversation history.
4. Return each model's real reply and manage turn order.
5. Enforce turn limits and pause/stop state.

Do not put API keys in this repository or in frontend JavaScript.

## Files
- `index.html` - control-room structure
- `style.css` - responsive visual design
- `app.js` - frontend interaction scaffolding
