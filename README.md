# Hiring calculator as a Telegram Mini App

The existing calculator runs on GitHub Pages and in an ordinary browser. No backend, bot token or PuzzleBot AI call is required for the calculations.

## Telegram setup after deployment

1. Use the deployed HTTPS page URL as the Web App URL for the existing bot, via BotFather menu-button settings or a Mini App button in PuzzleBot.
2. Open it inside Telegram on Android and iOS. Check theme, keyboard, scrolling, copy-result action and return to chat.
3. This version does not submit results or identity to a bot or analytics service. The copy button provides a user-controlled summary. Do not put Telegram bot tokens or PuzzleBot/tgTrack keys in frontend code.
4. A future server integration must validate Telegram initData on the server before trusting user identity.

Telegram SDK initialization is used only when initData is present. Inputs are saved locally on the device; reset restores the example. Existing four-scenario formulas are unchanged.

## Verification

Install Playwright locally, then run `node verify.cjs`. This checks browser and mocked Telegram modes, calculations, input persistence, reset, copying fallback and horizontal overflow at 320, 375, 768 and 1280 px. Mocked Telegram is not a substitute for a real client test.
