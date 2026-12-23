# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
- 2026-12-22 · 自 2026-12-22 起（owner 口述）：14:00–18:00（北京时间）不做站点工作、暂停自动发布，18:00 后恢复；此规则是否每天适用需再向 owner 确认。 — owner's words: "下午两点到六点不要工作。 晚上六点以后你再开始工作" — why: Owner 在 2026-12-22 09:58 提出工作时段限制，当时有新增页面任务排队；当天已安排 14:00 暂停、18:00 恢复。 (from dijiang:turn_04f46d310a88460bbe9a)

## Never do
_(none yet)_

## Product decisions
_(none yet)_

## Open issues
_(none yet)_

## Lessons
- 2026-12-23 · Promo code strings ("7YEARS", "CANDY2026") are set in the text face, not mono — a platform taste-mono finding overrode the earlier design lesson "码串用 <code> 等宽"; <code> styling keeps semantic markup only (font-family: in — why: Post-launch re-check flagged ui-monospace outside code on the live version; repaired 2026-12-22 in app/globals.css / recipe-styles.ts / site-config.json. (from run_1577bcae-f3c)
- 2026-12-21 · 深色游戏站的设计：表面只用色阶填充、无描边小件（页眉不加底线、步骤序号圆只用填充）、控件静止边线≥3:1、按压态必须加深换色并位移、字阶五步且最小 13px、码串用 <code> 字面量等宽。 — why: 首页渲染实测 reported_broken 的描边件、1px 按压差、12px 小字等项，已折入 visual_recipe.css 并通过 check_design。 (from run_1aa19118-375-design)
- 2026-12-21 · 图片生成不可用的站：asset_plan 的 library 图也必须写真实直链（Pexels images.pexels.com/...jpeg），"open-collection" 作 source 值会被校验拒；用 browse 到 pexels.com 搜索页拿真实照片直链。 — why: check_design 曾拒 /images/slots/home-hero.jpg 的 open-collection 条目；改为 Pexels 直链 + public-web-editorial-use 后通过。 (from run_1aa19118-375-design)
