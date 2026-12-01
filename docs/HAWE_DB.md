# HA'WE — Backend Data Model, Services, and API (AI reference)

> Purpose: compact, accurate backend reference to give an AI as context.
> Basis: `src/main/resources/db/migration` V1–V10 and `src/main/java/com/sapphire/hawe/**`. Checked 2026-12-01.
> Assumes `docs/TODO_2`–`docs/TODO_4` are complete (TODO_4 is app-only; it adds no schema or endpoints).
> Not implemented: remote push (FCM/APNs/SNS), Qdrant / embedding search, EventBridge. Do not describe them as existing.

## Layering

- **Controller** (REST) → **Service** (business logic) → **DAO** (MyBatis annotation mappers) → MariaDB (local) / MySQL (RDS).
- Packages are vertical slices: `com.sapphire.hawe.<feature>/{controller,service,dto,domain,dao}`.
  Features: `auth, badge, calendar, character, comment, dev, global, group, insight, mascot, mission, notification, poke, profile, reaction, search, submission, withdraw`.
- Side systems: file storage (local disk in dev, private S3 in prod), LLM (Anthropic Messages API over HTTP; mission generation, search query expansion, mascot), Python vision service (CLIP photo fit), EVM chain via web3j (badge mint/burn).
- Scheduling: Spring `@Scheduled`, Asia/Seoul. Async: `@TransactionalEventListener(AFTER_COMMIT)` + `@Async`.

---

## 1. Schema (21 tables)

### Migrations

| Version | Content |
|---|---|
| V1 | Initial schema (15 tables, consolidated) |
| V2 | Character seed |
| V3 | Notification reference columns (`group_id`, `mission_id`, `submission_id`) + indexes |
| V4 | AI mascot: `users.is_ai`, `comments.ai_detail`, mascot user seed |
| V5 | `user_badges`, `users.featured_badge_code` |
| V6 | `template_bandit_stats`, `template_bandit_applied`, `missions.template_policy`, `missions.selection_prob` |
| V7 | `user_chain_accounts` |
| V8 | `badge_mint_jobs` |
| V9 | `badge_mint_jobs.dead_retries`, `user_badges.contract_address` |
| V10 | `chain_burn_jobs` |

Rule: never edit an applied `V*` file (Flyway checksum). New changes go in `V11+`.

### ER diagram

```mermaid
erDiagram
  CHARACTERS ||--o{ USERS : "selected by"
  USERS ||--o{ GROUPS : owns
  USERS ||--o{ GROUP_MEMBERS : joins
  GROUPS ||--o{ GROUP_MEMBERS : has
  GROUPS ||--o{ GROUP_MISSION_SLOTS : customizes
  GROUPS ||--o{ MISSIONS : publishes
  MISSIONS ||--o{ SUBMISSIONS : receives
  USERS ||--o{ SUBMISSIONS : writes
  SUBMISSIONS ||--o{ COMMENTS : has
  USERS ||--o{ COMMENTS : writes
  COMMENTS ||--o{ COMMENT_MENTIONS : tags
  USERS ||--o{ COMMENT_MENTIONS : "mentioned in"
  SUBMISSIONS ||--o{ REACTIONS : has
  USERS ||--o{ REACTIONS : reacts
  SUBMISSIONS ||--o{ SUBMISSION_GUESSES : "legacy, unused"
  USERS ||--o{ POKES : "sends/receives"
  GROUPS ||--o{ POKES : scopes
  MISSIONS ||--o{ POKES : scopes
  USERS ||--o{ NOTIFICATIONS : "sends/receives"
  SUBMISSIONS ||--o{ SUBMISSION_AI_REVIEWS : "reviewed by AI"
  GROUPS ||--o{ GROUP_INSIGHTS : caches
  USERS ||--o{ USER_BADGES : earns
  USER_BADGES ||--o| BADGE_MINT_JOBS : "mint outbox"
  USERS ||--o| USER_CHAIN_ACCOUNTS : "anonymous address"
  MISSIONS ||--o| TEMPLATE_BANDIT_APPLIED : "reward applied"

  USERS {
    bigint id PK
    string email UK
    string password_hash
    string nickname
    bigint character_id FK
    string profile_image_url
    int token_version
    boolean is_ai
    string featured_badge_code
    datetime terms_agreed_at
    datetime privacy_agreed_at
    datetime created_at
  }
  GROUPS {
    bigint id PK
    string name
    bigint owner_id FK
    string invite_code UK
    string relation_type
    int daily_mission_count
    date start_date
    datetime created_at
  }
  GROUP_MISSION_SLOTS {
    bigint id PK
    bigint group_id FK
    int slot_no
    time publish_time
    time deadline_time
  }
  GROUP_MEMBERS {
    bigint id PK
    bigint group_id FK
    bigint user_id FK
    string role
    datetime joined_at
    string nickname_override
    bigint character_id_override FK
    string profile_image_url_override
  }
  MISSIONS {
    bigint id PK
    bigint group_id FK
    string content
    string category
    string template
    json params
    int slot_no
    datetime published_at
    datetime deadline_at
    date mission_date
    string generation_source
    string experiment_arm
    string template_policy
    double selection_prob
  }
  SUBMISSIONS {
    bigint id PK
    bigint mission_id FK
    bigint user_id FK
    string media_url
    string media_type
    int number_value
    string choice_value
    json answer_data
    string answer_text
    json answer_aliases
    string caption
    datetime submitted_at
    boolean is_late
  }
  COMMENTS {
    bigint id PK
    bigint submission_id FK
    bigint user_id FK
    string content
    string image_url
    json ai_detail
    datetime created_at
  }
  COMMENT_MENTIONS {
    bigint id PK
    bigint comment_id FK
    bigint mentioned_user_id FK
  }
  REACTIONS {
    bigint id PK
    bigint submission_id FK
    bigint user_id FK
    string sticker_type
  }
  SUBMISSION_GUESSES {
    bigint id PK
    bigint submission_id FK
    bigint user_id FK
    string guess_text
    boolean is_correct
    datetime created_at
  }
  POKES {
    bigint id PK
    bigint from_user_id FK
    bigint to_user_id FK
    bigint group_id FK
    bigint mission_id FK
    string type
    datetime sent_at
  }
  NOTIFICATIONS {
    bigint id PK
    bigint from_user_id FK
    bigint to_user_id FK
    bigint group_id
    bigint mission_id
    bigint submission_id
    string type
    string payload
    boolean is_read
    datetime created_at
  }
  CHARACTERS {
    bigint id PK
    string name
    string svg_key
  }
  SUBMISSION_AI_REVIEWS {
    bigint id PK
    bigint submission_id FK
    string kind
    string status
    double fit_score
    string badge
    string comment
    string model_version
    int attempts
    datetime created_at
    datetime updated_at
  }
  GROUP_INSIGHTS {
    bigint id PK
    bigint group_id FK
    string month
    string status
    json payload
    datetime generated_at
    datetime expires_at
    int attempts
    datetime created_at
    datetime updated_at
  }
  USER_BADGES {
    bigint id PK
    bigint user_id FK
    string badge_code
    string status
    datetime earned_at
    string token_id
    string tx_hash
    int chain_id
    string contract_address
    datetime confirmed_at
    datetime created_at
  }
  USER_CHAIN_ACCOUNTS {
    bigint user_id PK
    string address UK
    datetime created_at
  }
  BADGE_MINT_JOBS {
    bigint id PK
    bigint user_badge_id FK
    string status
    int attempts
    int dead_retries
    datetime next_attempt_at
    string last_error
    string tx_hash
    datetime sent_at
    datetime created_at
    datetime updated_at
  }
  CHAIN_BURN_JOBS {
    bigint id PK
    string address
    string status
    int attempts
    int empty_checks
    datetime next_attempt_at
    string last_error
    datetime created_at
    datetime updated_at
  }
  TEMPLATE_BANDIT_STATS {
    bigint id PK
    string scope
    bigint group_id
    string template
    double alpha_real
    double beta_real
    double alpha_syn
    double beta_syn
    int n_missions
    datetime updated_at
  }
  TEMPLATE_BANDIT_APPLIED {
    bigint mission_id PK
    datetime applied_at
  }
```

`CHAIN_BURN_JOBS` and `TEMPLATE_BANDIT_STATS` intentionally have no FK (see notes).

### Unique keys

| Table | Key | Purpose |
|---|---|---|
| `groups` | `invite_code` | Globally unique 6-char code |
| `group_mission_slots` | `(group_id, slot_no)` | One override row per slot |
| `missions` | `(group_id, mission_date, slot_no)` | No duplicate publishing |
| `submissions` | `(mission_id, user_id)` | One submission per member (`ALREADY_SUBMITTED`) |
| `reactions` | `(submission_id, user_id, sticker_type)` | Different stickers allowed, same one toggles |
| `pokes` | `(from_user_id, to_user_id, mission_id, type)` | One poke per mission |
| `submission_ai_reviews` | `(submission_id, kind)` | `INSERT IGNORE` claim prevents duplicate AI runs |
| `group_insights` | `(group_id, month)` | One cache row per month |
| `user_badges` | `(user_id, badge_code)` | Each badge earned once |
| `user_chain_accounts` | `address` | One anonymous address per user (PK `user_id`) |
| `badge_mint_jobs` | `user_badge_id` | One outbox job per badge |
| `template_bandit_stats` | `(scope, group_id, template)` | One stat row per arm |

### Column notes — core

- **`users`**: email/password login (no social login); required consent timestamps. `profile_image_url` stores a file key (`profiles/uuid.jpg`), converted to a public URL in responses. `token_version` (default 0) increments on password change and is compared with the JWT `tv` claim (missing claim = 0). `is_ai` marks the mascot `별이` (`byeol@hawe.invalid`, password hash `!` so it cannot log in). `featured_badge_code` is the user's chosen featured badge (NULL = auto: highest tier).
- **`groups`**: `relation_type` is `COUPLE / FAMILY / FRIEND / RIVAL / CASUAL` (VARCHAR, validated in service; default `CASUAL`). It only shapes LLM tone/banned topics, never template choice. `daily_mission_count` 1–5 (default 1). `start_date` is COUPLE only. No time columns.
- **`group_mission_slots`**: per-slot overrides; missing row or NULL → config defaults (`hawe.mission.*`, publish 09:00, deadline 23:00). Effective time = `COALESCE(slot value, config default)`. Settings API replaces all slots; reducing the count deletes out-of-range rows.
- **`group_members`**: per-group `nickname_override`, `character_id_override`, `profile_image_url_override`; all NULL → default profile. Authors who left a group are shown with their default profile.
- **`missions`**: `template` is a template code (VARCHAR, validated in service — no ENUM). `params` JSON holds template blanks (`{}` if none; targeted templates include `targetUserId`). `published_at` / `deadline_at` are frozen at publish time, so later settings changes never affect open missions or lateness. `mission_date` = date of `published_at`. `generation_source` = `AI / AI_FALLBACK / PLACEHOLDER`; `experiment_arm` = `AI / RANDOM / NULL` (topic A/B); `template_policy` = `BANDIT / RANDOM / FORCED / NULL`; `selection_prob` = approximate selection probability (200 resamples incl. ε) for IPS evaluation. These four are report-only, never sent to apps.
- **Template codes** (10): `PHOTO_NOW, PHOTO_GALLERY, PHOTO_COLOR, TEXT_ACROSTIC, TEXT_ONE_WORD, TEXT_REVIEW, TEXT_BALANCE, TEXT_FILL_BLANK, DRAW_SKETCH` (publishing paused), `DRAW_A_TO_B`. Shapes: `docs/BACKEND/MISSIONS_API.md` §1.
- **`submissions`** — hybrid answer storage:

  | Kind of value | Where | Why |
  |---|---|---|
  | Aggregated / filtered | Columns: `number_value` (review stars 1–5), `choice_value` (`A`/`B`) | One-line SQL `AVG` / `GROUP BY`, DB type safety |
  | Display-only, shape varies by template | `answer_data` JSON (`{"text": "..."}`) | New templates need no migration |
  | Files | `media_url` + `media_type` (`IMAGE`) | NULL for text templates |

  Required fields per template are validated in `SubmissionService`, not by DB constraints. Text max 500 chars, caption max 200 (service). API field mapping: `number→number_value`, `choice→choice_value`, `text→answer_data.text`. Promote a JSON key to a column only when it must be aggregated or searched. `is_late` is computed at submit time from `missions.deadline_at`. Legacy rows may contain slider values (`number_value` 0–100, `answer_data.guess`) from before 2026-10-19.
- **Legacy, unused**: `submissions.answer_text`, `submissions.answer_aliases`, table `submission_guesses` (answer-guessing feature dropped with voice missions on 2026-10-12). Kept because deletion/withdrawal queries still reference them.
- **`comments`**: `image_url` stores a file key; image-only comment has `content = ''`. `ai_detail` (JSON) only on mascot comments.
- **`pokes`**: `type` = `poke` only. Old `fling` rows are ignored on read.
- **`notifications`**: `from_user_id` NULL for system notifications. Types: `topic, poke, comment, mention, badge`. `group_id / mission_id / submission_id` are nullable references without FK. `payload` is unused by the current in-app list.
- **`submission_ai_reviews`**: async photo-topic fit (`kind` default `TOPIC_FIT`). `fit_score` stays in the DB; the API exposes only `badge` and `comment` (≤ 100 chars). Deleted before submissions on group deletion / withdrawal.
- **`group_insights`**: `GENERATING / READY / FAILED`, JSON payload (no raw submission text), valid until the 2nd of next month, then kept permanently only if all missions of that month are closed. `updated_at` recovers jobs stuck > 5 min.
- **Stamps** are not stored: `Stamp.of(submitted, late, closed, memberWhenPublished)`, per mission.

### Column notes — bandit (V6)

- `template_bandit_stats`: Beta parameters per arm. `scope` = `GLOBAL` or `GROUP`. Global rows use `group_id = 0` (MariaDB UNIQUE allows multiple NULLs), so there is **no FK**; `GroupService.deleteGroupCascade` deletes the group rows first. `alpha_syn / beta_syn` exist but stay 0 — the synthetic LLM prior was deliberately not built.
- `template_bandit_applied`: missions whose reward is already applied (idempotency). Deleted before the mission.

### Column notes — badges (V5, V7–V10)

- `user_badges.status`: `EARNED, MINTING, CONFIRMED, FAILED, ISSUED_OFFCHAIN`. API normalizes to `RECORDING` (EARNED / MINTING / ISSUED_OFFCHAIN), `ON_CHAIN` (CONFIRMED), `FAILED`. `token_id`, `tx_hash`, `chain_id`, `contract_address`, `confirmed_at` are filled after a confirmed mint. `contract_address` detects network/contract changes (old NULL rows use the configured address). `badge_code` values are never renamed or reused (token URI references them).
- `user_chain_accounts`: user ↔ anonymous on-chain address. **No private key or seed columns** (server minter key comes from the environment).
- `badge_mint_jobs` (outbox): `PENDING / SENT / DONE / DEAD`; `last_error` stores a reason code only; `dead_retries` allows one manual retry per dead job.
- `chain_burn_jobs`: burns on account deletion: `PENDING / DONE / DEAD`. Holds only the address — **no user id, FK, or hash**, so nothing links back after deletion.
- Deletion order on withdrawal: mint jobs → user badges → chain account → user (no CASCADE anywhere).

---

## 2. Services

| Service | Responsibility |
|---|---|
| `AuthService` | Register / login, password hashing, JWT issue/verify, token version |
| `GroupService` | Create / join / settings (count, slots) / members / leave with successor / cascade delete |
| `GroupProfileService`, `ProfileService` | Per-group and default profile, images |
| `WithdrawService` | Account deletion in FK-safe order, enqueue chain burn |
| `CharacterService` | Character list and selection |
| `MissionScheduler` → `MissionPublisher` | Every minute: for each group/slot past its publish time with no mission, publish in a `REQUIRES_NEW` transaction. Timing via `MissionTiming` |
| `MissionTemplateSelector` | Builds candidates (no repeated medium in a day; if 1/day, avoid yesterday's medium; relax when short), then picks one: `TemplatePolicy` `random` (default, bit-identical to legacy) or `bandit` (`BanditSampler`). Assigns a target member (fill-in-blank always, drawing by configured probability). Deterministic seed |
| `BanditSampler`, `BanditStatsService`, `BanditRewardCalculator`, `BanditApplyJob` | Hierarchical Thompson Sampling (κ = 2, ε = 0.05, ×0.85 repeat penalty over 3 days, 40% share cap over 7 days, 30-day half-life). Daily 03:00 job folds closed missions' participation into stats. Read failure → warn and fall back to random |
| `AiMissionGenerator` / `FallbackMissionGenerator` / `PlaceholderMissionGenerator`, `GroupContextBuilder`, `AnthropicClient` | LLM fills `{content, category, params}` with forced tool use; context excludes nicknames, group names, submissions |
| `GeneratedMissionValidator` | Length, banned words, format, bigram similarity ≥ 0.8 to recent missions rejected → retry → fallback |
| `ExperimentAssigner`, `ExperimentReportService`, `TemplatePolicyReportService` | Topic A/B (`SHA-256(salt|group|date)`), template-policy report (IPS / Hajek, weight cap 20) |
| `MissionService` | Today's missions, single mission, template catalog |
| `SubmissionService` | Submit (lateness, duplicate block, per-template validation), feed with lock (`423`), post detail |
| `MissionResultService` | Aggregate results for the balance game |
| `CommentService`, `ReactionService`, `PokeService` | Comments (@mentions, image), sticker toggle, poke |
| `NotificationService` / listener | AFTER_COMMIT in-app notifications; list, unread count, read |
| `CalendarService` | Group calendar (per-mission stamps), `/me/stats` |
| `GroupInsightService` / `InsightScheduler` | Monthly insights, async generate + cache (1st of month 00:10) |
| `TopicFitService`, `MascotService` | Async photo fit via vision service; mascot comments/reactions |
| `MissionSearchService` (+ query expander, Nori tokenizer) | Past-mission search; LLM expands the query only; weighted Nori matching; visibility filter; no scores in output |
| `BadgeEvaluationService`, `BadgeEventListener`, `BadgeSweepJob` / `BadgeSweepService`, `BadgeAwardService`, `BadgeBackfillService` | Award badges on events (submission) and in a daily 03:30 sweep (streaks, perfect month, photo, crowd favorite, group anniversaries); write `user_badges` + mint job in one transaction; `badge` notification |
| `BadgeQueryService` | My badges, catalog with progress, featured badge (`FeaturedBadgeSelector`) |
| `BadgeMintWorker`, `BadgeMintRecorder`, `BadgeChainClient`, `BadgeChainEnableSweeper`, `BadgeBalanceMonitor`, `ChainBurnWorker`, `BadgeChainStatusService` | Single outbox worker (poll 15 s), receipt re-check, retry/backoff → `DEAD`; backfill when chain is enabled; minter balance monitoring; burns on withdrawal; ops status |
| `BadgeMetadataService` | Public token JSON / SVG (no personal data) |

## 3. REST API

All `/api/**` except auth and public badge metadata require `Authorization: Bearer <JWT>`. Errors: `{code, message}`.

### Auth / me
- `POST /api/auth/register` (`email, password, nickname, agreeTerms, agreePrivacy`), `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/email-check`
- `GET /api/me`, `PATCH /api/me/password`, `GET /api/me/stats`
- `PATCH /api/me/profile`, `PUT /api/me/profile-image` (multipart), `DELETE /api/me/profile-image`
- `PATCH /api/me/character`, `GET /api/characters`
- `DELETE /api/me` — account deletion

### Groups
- `GET /api/groups` (includes today's submission state), `POST /api/groups` (`name`, optional `relationType`, `startDate`, `dailyMissionCount`, `missionSlots`)
- `GET /api/groups/{groupId}`, `PATCH /api/groups/{groupId}/settings`
- `GET /api/groups/{groupId}/members` — monthly submission counts + `featuredBadge {code, name, tier, imageKey}` or null
- `GET /api/invites/{code}`, `POST /api/groups/join`, `POST /api/groups/{groupId}/invite-code`
- `DELETE /api/groups/{groupId}/members/me` (owner must pass `successorUserId`; last member deletes the group)
- `PUT /api/groups/{groupId}/members/me/profile`, `PUT …/profile-image`, `DELETE …/profile`

### Missions and submissions (detail: `docs/BACKEND/MISSIONS_API.md`)
- `GET /api/groups/{groupId}/missions/today` — open missions by slot (`template`, `params`), my submission state, next publish time
- `GET /api/missions/{missionId}`, `GET /api/mission-templates`
- `POST /api/missions/{missionId}/submissions` — multipart: `file, text, number, choice, caption` (only what the template needs). Server stores the file (local or S3); no presigned uploads
- `GET /api/missions/{missionId}/submissions` — feed; `423 Locked` until I submit
- `GET /api/missions/{missionId}/result` — balance-game aggregate (submitters only; non-aggregate template → 400)
- `GET /api/submissions/{id}` — post detail (submitters of that mission only)

### Search
- `GET /api/search/missions?q=&groupId=&limit=` — `q` 2–50 chars, `groupId` optional (must be my group), `limit` 1–50 (default 20). Scope: missions of groups I belong to that are closed or that I submitted. Item: `missionId, groupId, groupName, content` (`[target]` shown as "friend"), `template, missionDate, matchedTerms[{term, viaExpansion}], expanded, submitted`. No scores. Opening the feed still follows the `423` rule.

### Comments, reactions, pokes
- `GET/POST /api/submissions/{id}/comments` (multipart, @mentions, image), `DELETE /api/comments/{id}`
- `POST /api/submissions/{id}/reactions` — sticker toggle
- `POST /api/groups/{groupId}/pokes` — `toUserId`, `type=poke`, optional `missionId` (default: first slot's current mission). Sender from the token

### Records
- `GET /api/groups/{groupId}/calendar?month=YYYY-MM` — per-group, per-mission stamps
- `GET /api/groups/{groupId}/insights?month=YYYY-MM` — `202 GENERATING` / `200 READY`

### Notifications
- `GET /api/notifications`, `GET /api/notifications/unread-count`, `PATCH /api/notifications/{id}/read`, `PATCH /api/notifications/read-all`
- Types: `topic, poke, comment, mention, badge`. Apps must tolerate unknown types.

### Badges
- `GET /api/me/badges` — `code, name, description, tier, imageKey, earnedAt, status (RECORDING|ON_CHAIN|FAILED), tokenId, explorerUrl, featured`. `tokenId` / `explorerUrl` only when `ON_CHAIN`; user address never returned
- `GET /api/badges/catalog` — all badges with `target, progress, earned, earnedAt`
- `PUT /api/me/badges/featured` — set or clear the featured badge (must be earned)
- Public: `GET /badges/meta/{CODE}.json`, `GET /badges/img/{imageKey}.svg` (token metadata, no personal data)
- Not implemented: `POST /api/me/badges/{code}/retry`, single-burn admin API

### Internal / dev
- `X-Admin-Token` header, wrong token → 404: `GET /internal/experiments/topic`, `GET /internal/experiments/template-policy`, `POST /internal/badges/backfill`, `GET /internal/badges/chain-status`
- `/api/dev/**` (20 endpoints: clock control, force publish/reroll/deadline, seed users, login-as, fake submissions/pokes/reactions/comments, reset). Development only; exposure in production is a known risk.

## 4. Scheduled and async work

| Job | Trigger | Work |
|---|---|---|
| `MissionScheduler` | Every minute | Publish due slots: select template → LLM → validate → save (`published_at`, `deadline_at` frozen) → `topic` notification. Repeated LLM/validation failure → fallback sentence |
| `BanditApplyJob` | Daily 03:00 (`hawe.bandit.enabled`) | Apply closed missions' participation to bandit stats once |
| `BadgeSweepJob` | Daily 03:30 | Scheduled badge rules |
| `InsightScheduler` | 1st of month 00:10 | Monthly insights |
| `BadgeMintWorker` | Every 15 s | Send / confirm mint and burn jobs; chain off → badges stay `ISSUED_OFFCHAIN` until the enable sweeper backfills |
| AFTER_COMMIT listeners | Commit of submission / comment / poke / publish / badge | In-app notifications; `@Async` photo fit and mascot comment; event-driven badge evaluation |

Key config switches: `hawe.bandit.template-policy` (`random` default | `bandit`), `hawe.bandit.enabled`, `hawe.chain.*` (chain on/off, RPC, contract, worker interval), `hawe.badge.sweep-cron`, `hawe.mission.*` (default slot times).

## 5. Out of scope / not implemented

- Remote push delivery (FCM / APNs / SNS) and device token storage. Apps contain client scaffolding only.
- Qdrant / embedding search (`RecallService`, search stage 2). Search uses LLM expansion + Nori.
- Public testnet deployment of the badge contract (Base Sepolia target; verified locally).
- Answer-guessing game (legacy columns remain).
