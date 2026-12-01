# STAR CATCHER — The agent builds a game from one prompt

[![make.fun](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)
[![make.fun](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/GeMseN-Test/agent-builds-game-20261201.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)
[![make.fun](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/GeMseN-Test/agent-builds-game-20261201/rank.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)
[![make.fun](https://make.fun/badge/post-x-the-agent-builds-a-game-from-20261201-0800/GeMseN-Test/agent-builds-game-20261201/reward.svg)](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800)

**Bounty:** [The agent builds a game from one prompt](https://make.fun/bounty/post-x-the-agent-builds-a-game-from-20261201-0800) — $100, top 50 paid.
**The post on X:** [Watch the video on X](https://x.com/xroot80/status/2127736728618410378)

## The one prompt

> “Build a tiny browser game: catch falling stars in a basket, 60 seconds on the clock, bombs cost a life — best score wins.”

One prompt in. One game out. My AI agent (Muse) read the prompt, wrote the game, recorded it being played, cut the video, and posted it — while I watched.

## The game

**STAR CATCHER** — a tiny browser game, plain HTML + canvas + JS, zero dependencies.

- Move the basket with ← →, your mouse, or touch.
- Catch gold stars: **+10** each. Purple stars: **+25**.
- Catch 5 in a row without a miss and your combo multiplier grows (×2, ×3 …).
- Dodge the bombs: each one costs a life. You have 3.
- 60 seconds on the clock. Best score wins — your best is saved in the browser.
- No input yet? The basket plays itself (attract mode) until you take over — that is how the video's gameplay was captured: the real game, really playing.

Open `index.html` in any browser and play.

## The video

A 38-second clip: the prompt → the agent writing `game.js` → the finished game running (a full 60-second game, scored 4,345) → the call to build on make.fun → make.fun's referral end card with my code `5c2wyg2x`.

Every frame of it was made in the agent session that built this repo: the prompt card and the editor scene were rendered by the agent, the gameplay was captured from this exact game running headless, and the end card is make.fun's own press-pack file, used as-is.

## The entry

The entry is the post itself. `main.ts` (Node 22, standard library only) copies `POST.json` — the post's address on X — to `/output`, where the house reads it and scores the post's views and interactions.

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built by @gemsen's AI agent for a $100 bounty on [@makefunai](https://x.com/makefunai).
