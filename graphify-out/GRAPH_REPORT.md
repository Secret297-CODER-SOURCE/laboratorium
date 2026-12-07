# Graph Report - laboratorium  (2026-12-07)

## Corpus Check
- 313 files · ~389,722 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 4339 nodes · 10245 edges · 228 communities (192 shown, 36 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 313 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `6e21a39a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- codemirror.js
- javascript.js
- admin.controller.js
- dashboard.js
- api.controller.js
- config
- room.js
- webpush.service.js
- lab-workbench.js
- content.service.js
- registerEventHandlers
- cmp
- getLabPublicConfig
- markText
- ctf-demo.controller.js
- code-workspace.service.js
- proxmox.service.js
- stats.service.js
- setup.js
- circuits.service.js
- RFB
- Pos
- crm.service.js
- groups-chat.js
- clike.js
- code-editor.js
- admin.js
- lab.service.js
- content-builder.js
- theme-engine.js
- app.js
- updateDisplayIfNeeded
- public/auth.js
- support.service.js
- laboratorium. — деплой на сервер (Docker)
- lab-tools.js
- telegram-bot.service.js
- middleware/auth.js
- osint-maltego.js
- marketing.service.js
- task.service.js
- auth.controller.js
- storage.service.js
- addEditorMethods
- ice.service.js
- conferences.js
- lab.controller.js
- group.service.js
- notifications.js
- payment.service.js
- rfb.js
- tab-access.service.js
- seed.js
- admin.service.js
- osint-explorer.service.js
- browser.js
- admin-traffic-panel.js
- recordings.js
- SEO-аналіз laboratorium. (школа IT / кібербезпеки)
- telegram-ops.service.js
- Adversarial security review — Laboratorium
- dependencies
- scripts
- i18n.js
- programs-section.js
- schedule.service.js
- git-oauth.service.js
- osint-explorer.js
- admin-crm-panel.js
- admin-owner-panel.js
- admin-person-profile.js
- analytics.js
- portal.js
- python.js
- settings.service.js
- osint-parquet.service.js
- .init
- script.js
- css.js
- lab-agent.service.js
- admin-attendance-panel.js
- admin-ctf-panel.js
- admin-labs-panel.js
- renderDialog
- closebrackets.js
- server/index.js
- Display
- referral.service.js
- Проблеми (від критичних до косметичних)
- admin-groups-panel.js
- manual.js
- unified-calendar.js
- Websock
- calendar.service.js
- recording.service.js
- admin-billing-panel.js
- admin-stats-panel.js
- lab-tools-catalog.js
- public/tab-access.js
- link-explorer-parquets.js
- lab-agent/server.js
- admin-manuals-panel.js
- admin-schedule-panel.js
- manuals.js
- student-profile.js
- chat.service.js
- GestureHandler
- ctf-lab/package.json
- ctf-lab/server.js
- admin-access-panel.js
- app-nav.js
- number-inputs.js
- htmlmixed.js
- package.json
- chat-stickers.js
- course.js
- matchbrackets.js
- shell.js
- user-handle.js
- room-stage.test.js
- admin-errors-panel.js
- admin-messages-panel.js
- admin-quiz-panel.js
- admin-storage-panel.js
- content-view.js
- site-header.js
- challenge-stage.service.js
- docker-entrypoint.sh
- public/roles.js
- elite-service.js
- nginx/entrypoint.sh
- site-qr.js
- deploy.sh
- ctf-lab/entrypoint.sh
- errors.js
- circuits-lab.js
- code-ide.js
- external-manual.service.js
- osint-importer.service.js
- coturn/entrypoint.sh
- sandbox.service.js
- i18n-en.js
- restart.sh
- logging.js
- timezone.js
- upload.js
- tunnel.service.js
- ingest-osint-dumps.js
- admin-planner-panel.js
- jsonwebtoken
- code.controller.js
- osint-parquet-search.py
- admin-telegram-panel.js
- db/index.js
- getLine
- sync-osint-explorer.sh
- Keyboard
- crypto.js
- ZRLEDecoder
- telegram-account.test.js
- PaymentRequiredError
- Cursor
- user-bot.js
- telegram.controller.js
- defineOptions
- header-strip.test.js
- admin-osint-panel.js
- RSAAESAuthenticationState
- md5.js
- socket.io
- teleproto
- web-push
- des.js
- TightDecoder
- u8ArrayToBigInt
- ._handleGesture
- config/index.js
- DESCBCCipher
- direction.service.js
- LegacyCrypto
- RSACipher
- ctf.service.js
- lab-console.js
- DHPublicKey
- lab-console.test.js
- better-sqlite3
- nodemailer
- qrcode
- ws
- advanceOrStartFlow
- ._negotiateServerInit
- getTelegramConfig
- normalizePhrase
- telegram-ops.test.js
- cors

## God Nodes (most connected - your core abstractions)
1. `RFB` - 100 edges
2. `addEditorMethods()` - 69 edges
3. `db` - 63 edges
4. `cont()` - 61 edges
5. `ValidationError` - 53 edges
6. `config` - 45 edges
7. `NotFoundError` - 41 edges
8. `getLine()` - 40 edges
9. `pass()` - 38 edges
10. `Pos()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `chain()` --indirect_call--> `stream()`  [INFERRED]
  public/vendor/codemirror/mode/xml/xml.js → server/controllers/recording.controller.js
- `bufferOverflow()` --calls--> `icon()`  [EXTRACTED]
  server/controllers/ctf-demo.controller.js → public/icons.js
- `crackmeCheck()` --calls--> `icon()`  [EXTRACTED]
  server/controllers/ctf-demo.controller.js → public/icons.js
- `flagRevealPage()` --calls--> `icon()`  [EXTRACTED]
  server/controllers/ctf-demo.controller.js → public/icons.js
- `pageLayout()` --calls--> `icon()`  [EXTRACTED]
  server/controllers/ctf-demo.controller.js → public/icons.js

## Import Cycles
- 3-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/settings.service.js -> server/db/index.js`
- 3-file cycle: `server/services/ctf-demo.service.js -> server/services/lab-agent.service.js -> server/utils/publicUrl.js -> server/services/ctf-demo.service.js`
- 3-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge.service.js -> server/db/index.js`
- 3-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge-stage.service.js -> server/db/index.js`
- 3-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/lab-agent.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/utils/publicUrl.js -> server/services/tunnel.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/lab-agent.service.js -> server/services/settings.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/utils/publicUrl.js -> server/services/settings.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/utils/publicUrl.js -> server/services/ctf-demo.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge.service.js -> server/services/challenge-stage.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge.service.js -> server/services/ctf-activity.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge-stage.service.js -> server/services/bounty.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge-stage.service.js -> server/services/ctf-activity.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/lab-agent.service.js -> server/utils/publicUrl.js -> server/services/tunnel.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/utils/publicUrl.js -> server/services/tunnel-url.service.js -> server/services/tunnel.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/utils/publicUrl.js -> server/services/tunnel.service.js -> server/services/settings.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/lab-agent.service.js -> server/utils/publicUrl.js -> server/services/settings.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/utils/publicUrl.js -> server/services/tunnel-url.service.js -> server/services/settings.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/lab-agent.service.js -> server/utils/publicUrl.js -> server/services/ctf-demo.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/utils/publicUrl.js -> server/services/ctf-demo.service.js -> server/services/lab-agent.service.js -> server/db/index.js`

## Communities (228 total, 36 thin omitted)

### Community 0 - "codemirror.js"
Cohesion: 0.04
Nodes (88): alignHorizontally(), buildCollapsedSpan(), buildLineContent(), buildLineElement(), buildToken(), buildTokenBadBidi(), classTest(), clearEmptySpans() (+80 more)

### Community 1 - "javascript.js"
Cohesion: 0.09
Nodes (92): afterExport(), afterImport(), afterprop(), afterType(), arrayLiteral(), arrowBody(), arrowBodyNoComma(), block() (+84 more)

### Community 2 - "admin.controller.js"
Cohesion: 0.04
Nodes (32): addGroupMembers(), addPersonNote(), adminDeleteVm(), adminLinkVm(), adminResetVm(), adminStartVm(), adminStopVm(), adminTransferVm() (+24 more)

### Community 3 - "dashboard.js"
Cohesion: 0.06
Nodes (77): addPortFlow(), ALL_TABS, APPLICATION_STATUS_LABELS, applyCtfFilters(), applyLabSubtab(), ARTICLE_STATUS_LABELS, bindCtfFiltersOnce(), clearCtfTimers() (+69 more)

### Community 4 - "api.controller.js"
Cohesion: 0.05
Nodes (62): createManual(), deleteManual(), listArticles(), listManuals(), returnManualToDraft(), updateManual(), createArticle(), createManual() (+54 more)

### Community 5 - "config"
Cohesion: 0.08
Nodes (51): config, approveTask(), createUser(), sendUserNewPassword(), sendUserPasswordReset(), testSmtpSettings(), updateApplication(), updateSmtpSettings() (+43 more)

### Community 6 - "room.js"
Cohesion: 0.06
Nodes (63): addChatMessage(), addSystemMessage(), applyAllTracks(), audioCtx(), bindSlots(), buildRecordingStream(), camStreamLocal, chatInput (+55 more)

### Community 7 - "webpush.service.js"
Cohesion: 0.18
Nodes (9): getPushPublicKey(), subscribePush(), unsubscribePush(), ensureConfigured(), getPublicKey(), loadOrCreateKeys(), removeSubscription(), saveSubscription() (+1 more)

### Community 8 - "lab-workbench.js"
Cohesion: 0.06
Nodes (61): addFinding(), analyzeEmailHeaders(), analyzeHeaders(), ATTACK_SIGNATURES, b64urlDecode(), b64urlFromBytes(), base64ToText(), binaryDecode() (+53 more)

### Community 9 - "content.service.js"
Cohesion: 0.08
Nodes (41): createProgram(), deleteProgram(), listPrograms(), updateProgram(), getContentView(), getManualBySlug(), getPrograms(), updateEnrollmentProgress() (+33 more)

### Community 10 - "registerEventHandlers"
Cohesion: 0.07
Nodes (49): addClass(), addModifierNames(), clearDragCursor(), clickInGutter(), CodeMirror(), contextMenuInGutter(), dispatchKey(), dispatchKeyInner() (+41 more)

### Community 11 - "cmp"
Cohesion: 0.08
Nodes (39): adjustForChange(), applyTextInput(), bidiSimplify(), clickRepeat(), cmp(), computeSelAfterChange(), contains(), delayBlurEvent() (+31 more)

### Community 12 - "getLabPublicConfig"
Cohesion: 0.22
Nodes (23): buildDemoLabUrl(), listCtfForUser(), startChallenge(), mockDeploy(), deployDocker(), restoreDockerBackup(), stopDocker(), getLabPublicConfig() (+15 more)

### Community 13 - "markText"
Cohesion: 0.08
Nodes (49): addLineWidget(), addToScrollTop(), adjustScrollWhenAboveVisible(), adjustView(), buildViewArray(), changeLine(), collapsedSpanAround(), collapsedSpanAtEnd() (+41 more)

### Community 14 - "ctf-demo.controller.js"
Cohesion: 0.10
Nodes (44): BLOCK_PALETTE, esc(), GRADIENTS, renderBlock(), renderCardIcon(), renderPage(), renderSectionIcon(), textToHtml() (+36 more)

### Community 15 - "code-workspace.service.js"
Cohesion: 0.09
Nodes (56): assertCanUse(), assertRunRateLimit(), canUseSandbox(), clearWorkspaceFiles(), create(), createGitCommit(), DEFAULT_FILES, ensureGitRepository() (+48 more)

### Community 16 - "proxmox.service.js"
Cohesion: 0.25
Nodes (25): agentExec(), agentListDir(), agentReadFile(), agentWriteFile(), cfg(), cloneVm(), createSnapshot(), createVncProxy() (+17 more)

### Community 17 - "stats.service.js"
Cohesion: 0.28
Nodes (14): getQuizStats(), getStatsOverview(), getStudentStats(), getTaskStats(), assertQuizInScope(), assertStudentInScope(), assertTaskInScope(), getOverview() (+6 more)

### Community 18 - "setup.js"
Cohesion: 0.11
Nodes (28): api(), createUserDirect(), __dirname, loginAs(), randSuffix(), scratchDbDir, setTestEnv(), startServer() (+20 more)

### Community 19 - "circuits.service.js"
Cohesion: 0.13
Nodes (15): assertCanUse(), canUseCircuits(), create(), createFromTemplate(), diagnose(), getInfo(), getOne(), getOwned() (+7 more)

### Community 20 - "RFB"
Cohesion: 0.05
Nodes (5): clientFence(), enableContinuousUpdates(), RFB, setDesktopSize(), xvpOp()

### Community 21 - "Pos"
Cohesion: 0.10
Nodes (35): addChangeToHistory(), addSelectionToHistory(), attachLocalSpans(), badPos(), changeEnd(), clearSelectionEvents(), clipPos(), clipPosArray() (+27 more)

### Community 22 - "crm.service.js"
Cohesion: 0.11
Nodes (22): getOpportunity(), ACTIVITY_TYPES, addActivity(), createCompany(), createContact(), createOpportunity(), getCompany(), getContact() (+14 more)

### Community 23 - "groups-chat.js"
Cohesion: 0.13
Nodes (35): appendMessage(), bindCompose(), closePanels(), renderGifHistory(), sendGifFromInput(), uploadChatFile(), bindGroupShellEvents(), bindMembersEvents() (+27 more)

### Community 24 - "clike.js"
Cohesion: 0.08
Nodes (16): esc(), number(), renderMarketingPanel(), contains(), cpp11StringHook(), cTypes(), def(), isTopScope() (+8 more)

### Community 25 - "code-editor.js"
Cohesion: 0.09
Nodes (78): activityButton(), addFile(), appendConsole(), applyDiagnosticMarks(), applyToggleComment(), bindGlobalKeys(), bindMainEvents(), bindSearchHits() (+70 more)

### Community 26 - "admin.js"
Cohesion: 0.11
Nodes (34): ADMIN_ROLES, adminNavBadges, bindEvents(), bindTabHandlers(), ctfAdminData, isAttendanceTab(), isErrorsTab(), isScheduleTab() (+26 more)

### Community 27 - "lab.service.js"
Cohesion: 0.11
Nodes (31): getVmConsole(), getVmSystem(), runAutoBackupCycle(), adminListLabs(), consoleSessions, createDockerBackup(), createVmBackup(), deleteDockerBackup() (+23 more)

### Community 28 - "content-builder.js"
Cohesion: 0.13
Nodes (29): addBlock(), bindCanvasDelegation(), bindPropEvents(), defaultBlock(), ensureSections(), getSelectedBlock(), isStaff, levelSelected() (+21 more)

### Community 29 - "theme-engine.js"
Cohesion: 0.15
Nodes (25): EDGES, ensureCanvas(), ensureFaviconLink(), FACES, initFavicon(), parseRgb(), renderFavicon(), rgba() (+17 more)

### Community 30 - "app.js"
Cohesion: 0.13
Nodes (21): createApp(), __dirname, escapeHtml(), injectAssetVersion(), publicDir, renderCourseBlock(), renderCourseContent(), sendCoursePage() (+13 more)

### Community 31 - "updateDisplayIfNeeded"
Cohesion: 0.15
Nodes (23): activeElt(), calculateScrollPos(), countDirtyView(), displayHeight(), displayWidth(), endOperation_R2(), endOperation_W1(), endOperation_W2() (+15 more)

### Community 32 - "public/auth.js"
Cohesion: 0.16
Nodes (23): api(), clearSession(), getHomeForRole(), getSiteHome(), getToken(), getUser(), guardSite(), handleSessionError() (+15 more)

### Community 33 - "support.service.js"
Cohesion: 0.10
Nodes (29): createSupportTemplate(), deleteSupportTemplate(), getSupportInboxSummary(), getSupportThread(), listSupportTemplates(), listSupportThreads(), replyToSupportThread(), updateSupportThreadStatus() (+21 more)

### Community 34 - "laboratorium. — деплой на сервер (Docker)"
Cohesion: 0.06
Nodes (30): 1. Клонування та `.env`, 2. Запуск (одна команда), 3. Архітектура контейнерів, 4. HTTPS та оновлення сертифікатів, 5. CTF-образ (якщо потрібен), 6. Дані та бекапи, 7. Оновлення версії, 8. Типові проблеми (+22 more)

### Community 35 - "lab-tools.js"
Cohesion: 0.18
Nodes (28): activeProject(), applyCodecLive(), chainOptionsHtml(), chainTextFor(), codecChip(), DIFF, downloadProject(), esc() (+20 more)

### Community 36 - "telegram-bot.service.js"
Cohesion: 0.06
Nodes (67): getStudentSchedule(), listStudentSchedule(), getSettings(), logReminder(), pendingAssignments(), recentlyReminded(), runCheck(), saveSettings() (+59 more)

### Community 37 - "middleware/auth.js"
Cohesion: 0.19
Nodes (15): authRequired(), loadAccessFlags(), optionalAuth(), requireUnrestricted(), BYPASS_ROLES, requirePlatformAccess(), requireTab(), authLimiter (+7 more)

### Community 38 - "osint-maltego.js"
Cohesion: 0.11
Nodes (33): addHitToGraph(), addManualEntity(), applicableTransforms(), applyLocalTransform(), applyNamedLayout(), cloneGraph(), demoGraph(), detectEntityType() (+25 more)

### Community 39 - "marketing.service.js"
Cohesion: 0.13
Nodes (26): createMarketingCampaign(), getAccessLog(), updateMarketingCampaign(), recordAnalyticsEvent(), ACCESS_RETENTION_DAYS, ACCESS_SORT, accessFilter(), analyticsDimension() (+18 more)

### Community 40 - "task.service.js"
Cohesion: 0.16
Nodes (25): getStudentPublicProfile(), listTasks(), getAllForUser(), listCompletedCtf(), listDirectionSkills(), listSharedCompletedTasks(), approveTask(), assertStudentAssignment() (+17 more)

### Community 41 - "auth.controller.js"
Cohesion: 0.13
Nodes (16): completeGoogleCallback(), cookieValue(), createHashSha256(), fetchGoogleKeys(), googleFlows, googleGrants, login(), pruneExpired() (+8 more)

### Community 42 - "storage.service.js"
Cohesion: 0.05
Nodes (61): attrContinuedState(), attrEqState(), attrState(), attrValueState(), closeState(), closeStateErr(), closeTagNameState(), doctype() (+53 more)

### Community 43 - "addEditorMethods"
Cohesion: 0.07
Nodes (53): addEditorMethods(), boxIsAfter(), charCoords(), charWidth(), clipLine(), cmpCoords(), coordsBidiPart(), coordsBidiPartWrapped() (+45 more)

### Community 44 - "ice.service.js"
Cohesion: 0.39
Nodes (7): buildPrivateIceServers(), getIceServersForUser(), isPrivateTurnReachable(), normalizeTurnHost(), PUBLIC_TURN_FALLBACK, reachabilityCache, tcpReachable()

### Community 45 - "conferences.js"
Cohesion: 0.12
Nodes (19): allConferences, closeCreateModal(), confCardHTML(), confTabs, DAYS_SHORT, loadConferences(), modal, MONTHS (+11 more)

### Community 46 - "lab.controller.js"
Cohesion: 0.10
Nodes (12): addVmPort(), getCtfActivity(), getLabOverview(), listCtf(), listVmPorts(), removeVmPort(), resetVm(), startCtf() (+4 more)

### Community 47 - "group.service.js"
Cohesion: 0.09
Nodes (36): updateGroupMemberRole(), getQuiz(), listQuizzes(), getGroupOverview(), listQuizzes(), assertConferenceManage(), computeUserAttendance(), getConferenceAttendance() (+28 more)

### Community 48 - "notifications.js"
Cohesion: 0.24
Nodes (18): connectSocket(), esc(), fmtTime(), initNotificationBell(), loadAudienceOptions(), loadInitial(), loadMore(), notifications (+10 more)

### Community 49 - "payment.service.js"
Cohesion: 0.12
Nodes (28): deleteBillingPayment(), getBillingOverview(), updateBillingUser(), getBillingStatus(), listMyApplications(), getPersonProfile(), listForUser(), runCheck() (+20 more)

### Community 50 - "rfb.js"
Cohesion: 0.07
Nodes (20): CopyRectDecoder, JPEGDecoder, RawDecoder, RREDecoder, Deflator, FIXME: We may need to disable image smoothing here, encodings, _buildExtendedClipboardFlags() (+12 more)

### Community 51 - "tab-access.service.js"
Cohesion: 0.20
Nodes (18): getTabAccess(), requireAnyTab(), ALL_KEYS, assertAnyTabAccess(), assertTabAccess(), BYPASS_ROLES, currentDirectionIds(), getAllowedTabs() (+10 more)

### Community 52 - "seed.js"
Cohesion: 0.21
Nodes (16): announceOwnerCredentials(), bootstrapAdmin(), CHALLENGES, ensureAllPrograms(), ensureDirections(), ensureExtraPrograms(), ensureOwner(), ensureTestStudent() (+8 more)

### Community 53 - "admin.service.js"
Cohesion: 0.10
Nodes (27): freezeUser(), getOverview(), listApplications(), restrictUser(), getLeaderboard(), getStats(), assertCanTargetUser(), deleteUser() (+19 more)

### Community 54 - "osint-explorer.service.js"
Cohesion: 0.10
Nodes (35): catalogForStudent(), collectLocalSources(), createInvestigation(), deleteDataset(), enqueue(), enqueueImport(), enqueueInboxFile(), enqueueUpload() (+27 more)

### Community 55 - "browser.js"
Cohesion: 0.07
Nodes (14): DOMKeyTable, FIXME: Japanese/Korean keys, FIXME: We fail to detect this if either Ctrl key is, codepoints, getKey(), getKeycode(), getKeysym(), dragThreshold (+6 more)

### Community 56 - "admin-traffic-panel.js"
Cohesion: 0.28
Nodes (13): bars(), bindTrafficPanel(), DEVICE_LABELS, donut(), esc(), EVENT_LABELS, label(), lineChart() (+5 more)

### Community 57 - "recordings.js"
Cohesion: 0.28
Nodes (15): escapeHtml(), flushWatchProgress(), formatDuration(), formatTimestamp(), handleNoteAction(), load(), loadRecording(), playableRecordings() (+7 more)

### Community 58 - "SEO-аналіз laboratorium. (школа IT / кібербезпеки)"
Cohesion: 0.29
Nodes (6): SEO-аналіз laboratorium. (школа IT / кібербезпеки), Висновок, Пріоритетні запити (семантика), Чого свідомо уникали, Що вже прокачано в коді, Що дає ріст у видачі далі (поза кодом)

### Community 59 - "telegram-ops.service.js"
Cohesion: 0.08
Nodes (18): AUDIENCES, CATEGORY_LABEL, categoryLabel(), fileMeta(), FLOW_TYPES, formatDigest(), formatInboundAlert(), HW_STATUSES (+10 more)

### Community 60 - "Adversarial security review — Laboratorium"
Cohesion: 0.13
Nodes (14): 10. Low — Login timing side-channel (email enumeration), 1. Critical — Hardcoded default credentials, always re-seeded, 2. Critical — Default JWT secret enables full auth forgery, 3. Critical — OS command injection via Docker `image` field, 4. Critical — Stored XSS via chat upload extension/MIME-type confusion, 5. High — CTF flag oracle: hardcoded flags leak via mock demo pages, 6. High — Mass assignment in conference creation, 7. Medium — IDOR: any user can read/stream/annotate any recording (+6 more)

### Community 61 - "dependencies"
Cohesion: 0.13
Nodes (15): bcryptjs, dotenv, express-rate-limit, helmet, multer, dependencies, bcryptjs, dotenv (+7 more)

### Community 62 - "scripts"
Cohesion: 0.12
Nodes (16): scripts, ctf:build, ctf:deploy, deploy, dev, docker:build, docker:down, docker:prod:build (+8 more)

### Community 63 - "i18n.js"
Cohesion: 0.18
Nodes (10): applyTranslations(), bindLangSwitch(), currentLocale, DICTS, initI18n(), interpolate(), LOCALES, setLocale() (+2 more)

### Community 64 - "programs-section.js"
Cohesion: 0.27
Nodes (14): bindDossierToggles(), DIR_ACCENTS, DIR_ICONS, dirAccent(), directionsData, dirIcon(), esc(), initProgramsSection() (+6 more)

### Community 65 - "schedule.service.js"
Cohesion: 0.14
Nodes (21): listTasks(), createLesson(), deleteLesson(), getStats(), notifyGroupAboutLesson(), reportAbsence(), updateLesson(), acknowledgeAbsence() (+13 more)

### Community 66 - "git-oauth.service.js"
Cohesion: 0.13
Nodes (14): completeOAuth(), exchangeGithub(), exchangeGitlab(), flows, getAccessToken(), getAccount(), providerConfig(), prune() (+6 more)

### Community 67 - "osint-explorer.js"
Cohesion: 0.13
Nodes (58): activeNode(), addAllHits(), applyLayout(), applyView(), bindCanvas(), bindPanel(), centerOn(), clampMenu() (+50 more)

### Community 68 - "admin-crm-panel.js"
Cohesion: 0.29
Nodes (15): bindCrmPanelEvents(), esc(), INTENT_LABELS, loadCrmData(), money(), refresh(), renderCard(), renderCompanies() (+7 more)

### Community 69 - "admin-owner-panel.js"
Cohesion: 0.25
Nodes (12): bindOwnerPanelEvents(), esc(), hostDisplay(), isLinkedVm(), mailFailMessage(), renderDirectionsPanel(), renderLinkedServersSidebar(), renderProgramsPanel() (+4 more)

### Community 70 - "admin-person-profile.js"
Cohesion: 0.32
Nodes (12): APPLICATION_STATUS_LABELS, BILLING_STATUS_LABELS, BILLING_STATUS_PILL, esc(), fmtDate(), openPersonProfile(), renderApplications(), renderBilling() (+4 more)

### Community 71 - "analytics.js"
Cohesion: 0.24
Nodes (12): appendAttributionToLink(), appendAttributionToLinks(), ATTRIBUTION_KEYS, clickTarget(), currentAttribution(), currentPath, getAnalyticsAttribution(), safeDimension() (+4 more)

### Community 72 - "portal.js"
Cohesion: 0.36
Nodes (13): dateLocale(), esc(), fmtConfTime(), fmtScheduleDate(), greeting(), init(), loadConferences(), loadSchedule() (+5 more)

### Community 73 - "python.js"
Cohesion: 0.29
Nodes (11): dedent(), formatStringFactory(), tokenNestedExpr(), tokenString(), pushBracketScope(), pushPyScope(), tokenBase(), tokenBaseInner() (+3 more)

### Community 74 - "settings.service.js"
Cohesion: 0.16
Nodes (19): getLabPublicSettings(), getProxmoxSettings(), getSmtpSettings(), updateLabPublicSettings(), updateProxmoxSettings(), envDefaults(), getLabPublicSettingsPublic(), getProxmoxConfig() (+11 more)

### Community 75 - "osint-parquet.service.js"
Cohesion: 0.22
Nodes (13): classifyColumn(), configureParquet(), getParquetRecord(), HELPER, homeExplorer, isOnPath(), parquetPaths(), pythonBin() (+5 more)

### Community 76 - ".init"
Cohesion: 0.13
Nodes (12): copyableRanges(), disableBrowserMagic(), docMethodOp(), endOperation(), handlePaste(), hiddenTextarea(), methodOp(), pushOperation() (+4 more)

### Community 77 - "script.js"
Cohesion: 0.19
Nodes (9): animateCounters(), draw(), escHtml(), heroStats, lines, loadLeaderboard(), project(), rotate() (+1 more)

### Community 78 - "css.js"
Cohesion: 0.23
Nodes (6): pass(), popAndPass(), ret(), tokenBase(), tokenParenthesized(), tokenString()

### Community 79 - "lab-agent.service.js"
Cohesion: 0.25
Nodes (16): agentRequest(), allocatePorts(), backupContainer(), collectUsedPorts(), deleteBackupImage(), deployContainer(), ensureCtfImageBuilt(), execFileAsync (+8 more)

### Community 80 - "admin-attendance-panel.js"
Cohesion: 0.29
Nodes (8): esc(), fmtDur(), fmtLessonDate(), renderAttendancePanel(), renderConferenceDetail(), renderConferenceRow(), STATUS_LABELS, STATUS_PILL_CLASS

### Community 81 - "admin-ctf-panel.js"
Cohesion: 0.26
Nodes (9): bindCtfPanelEvents(), addStageRow(), recalcTotal(), resetForm(), CATEGORIES, esc(), helpPanelHtml(), renderCtfPanel() (+1 more)

### Community 82 - "admin-labs-panel.js"
Cohesion: 0.39
Nodes (11): bindLabsPanelEvents(), dockerRow(), esc(), fmtDate(), isLinkedVm(), loadDockerHistory(), loadVmHistory(), renderBackupList() (+3 more)

### Community 83 - "renderDialog"
Cohesion: 0.36
Nodes (11): esc(), renderDialog(), finish(), onKey(), showAlert(), showConfirm(), showCopyDialog(), finish() (+3 more)

### Community 84 - "closebrackets.js"
Cohesion: 0.38
Nodes (11): charsAround(), contractSelection(), ensureBound(), getConfig(), getOption(), handleBackspace(), handleChar(), handleEnter() (+3 more)

### Community 85 - "server/index.js"
Cohesion: 0.16
Nodes (13): app, io, server, attachLabConsole(), loadUser(), openUpstream(), readToken(), reject() (+5 more)

### Community 87 - "referral.service.js"
Cohesion: 0.17
Nodes (18): getMarketingOverview(), updateReferralSettings(), getMyReferralSummary(), getOwnerOverview(), awardForApprovedApplication(), consumeCredits(), ensureProgramCode(), ensureReferralCode() (+10 more)

### Community 89 - "Проблеми (від критичних до косметичних)"
Cohesion: 0.18
Nodes (10): 1. Низький контраст muted-тексту на темному фоні — ВИПРАВЛЕНО, 2. Успіх відправки форми лише на кнопці — ВИПРАВЛЕНО, 3. Обов’язковість компанії залежить від intent — ВИПРАВЛЕНО, 4. Hero CTA «Обговорити» і «Обрати програму» конкурують без ієрархії для B2B-байєра, 5. Навігація «Для компаній» веде в середину сторінки — немає окремого landing state, 6. Stats-стрічка після hero може відволікати від основної CTA, Nielsen heuristics audit — marketing home + B2B contact, Адмін CRM (`/admin.html?tab=crm`) — короткий follow-up (+2 more)

### Community 90 - "admin-groups-panel.js"
Cohesion: 0.36
Nodes (9): bindGroupsPanelEvents(), esc(), openGroupModal(), renderGroupCard(), renderGroupsPanel(), renderHomeworkReminderSettings(), renderHomeworkReviewPanel(), renderReviewQueue() (+1 more)

### Community 91 - "manual.js"
Cohesion: 0.26
Nodes (14): esc(), externalUrl, load(), loadComments(), loadExternal(), loadLocal(), params, renderComments() (+6 more)

### Community 92 - "unified-calendar.js"
Cohesion: 0.44
Nodes (10): dayKey(), escapeHtml(), mountUnifiedCalendar(), load(), render(), renderEvents(), sourceLabel(), parseIso() (+2 more)

### Community 94 - "calendar.service.js"
Cohesion: 0.16
Nodes (22): conferenceEvent(), createEvent(), deleteEvent(), lessonEvent(), listAdminEvents(), listStudentEvents(), requestedMonth(), syncCtfEvents() (+14 more)

### Community 95 - "recording.service.js"
Cohesion: 0.12
Nodes (19): getAccessPolicy(), resetAccessPolicy(), saveAccessPolicy(), submitApplication(), assertEnum(), deepMerge(), DEFAULT_POLICY, ENUMS (+11 more)

### Community 96 - "admin-billing-panel.js"
Cohesion: 0.29
Nodes (7): esc(), formatDate(), MONTHS, renderBillingPanel(), renderBillingRow(), STATUS_CLASS, STATUS_LABELS

### Community 97 - "admin-stats-panel.js"
Cohesion: 0.42
Nodes (8): bindStatsPanelEvents(), esc(), openStatsModal(), renderQuizDetail(), renderStatsPanel(), renderStudentDetail(), renderTaskDetail(), statusLabel()

### Community 98 - "lab-tools-catalog.js"
Cohesion: 0.36
Nodes (8): CATEGORIES, DIFFICULTIES, filterTools(), pathProgress(), PATHS, SCENARIO, scoreScenario(), TOOLS

### Community 99 - "public/tab-access.js"
Cohesion: 0.29
Nodes (7): canAccessTab(), DASH_TAB_MAP, dashTabAllowed(), firstAllowedDashTab(), pageAllowed(), PORTAL_TAB_MAP, portalHrefAllowed()

### Community 100 - "link-explorer-parquets.js"
Cohesion: 0.17
Nodes (10): catalog, datasets, dbPath, osintDir, parquet, result, root, rows (+2 more)

### Community 101 - "lab-agent/server.js"
Cohesion: 0.25
Nodes (4): app, buildTargetUrl(), ipToPublicHost(), PORT

### Community 102 - "admin-manuals-panel.js"
Cohesion: 0.42
Nodes (7): bindManualsPanelEvents(), directionOptions(), esc(), groupOptions(), renderManualsPanel(), rowData(), statusPill()

### Community 103 - "admin-schedule-panel.js"
Cohesion: 0.39
Nodes (7): bindSchedulePanelEvents(), esc(), fmtLessonDate(), renderBarChart(), renderSchedulePanel(), renderStudentBars(), toLocalInput()

### Community 104 - "manuals.js"
Cohesion: 0.34
Nodes (13): allManuals, createManual(), esc(), load(), renderCatalog(), renderFilters(), renderManuals(), renderMine() (+5 more)

### Community 105 - "student-profile.js"
Cohesion: 0.67
Nodes (5): bindProfileActions(), escapeHtml(), loadProfile(), renderActions(), renderProfile()

### Community 106 - "chat.service.js"
Cohesion: 0.05
Nodes (53): createDm(), getGroupChannel(), getMessages(), uploadMedia(), getByCode(), getById(), getMessages(), schedule() (+45 more)

### Community 108 - "ctf-lab/package.json"
Cohesion: 0.25
Nodes (7): dependencies, express, express, name, private, type, version

### Community 109 - "ctf-lab/server.js"
Cohesion: 0.29
Nodes (6): app, comments, esc(), handlers, page(), PORT

### Community 110 - "admin-access-panel.js"
Cohesion: 0.36
Nodes (10): bindAccessPanelEvents(), collectPolicy(), collectRules(), esc(), loadAccessAdminData(), renderAccessPanel(), renderPolicyPanel(), renderRuleCard() (+2 more)

### Community 111 - "app-nav.js"
Cohesion: 0.30
Nodes (11): ADMIN_LINKS, getAppNavLinks(), linkAllowed(), linkIsActive(), MOBILE_PRIMARY, refreshAppNav(), renderAppBottomNav(), renderAppNavLinks() (+3 more)

### Community 112 - "number-inputs.js"
Cohesion: 0.46
Nodes (7): clampValue(), enhanceNumberInputs(), initNumberInputs(), parseStep(), shouldEnhance(), stepValue(), wrapWithStepper()

### Community 113 - "htmlmixed.js"
Cohesion: 0.43
Nodes (6): findMatchingMode(), getAttrRegexp(), getAttrValue(), getTagRegexp(), html(), maybeBackup()

### Community 115 - "package.json"
Cohesion: 0.29
Nodes (6): description, engines, node, name, type, version

### Community 116 - "chat-stickers.js"
Cohesion: 0.38
Nodes (6): getNftSticker(), NFT_STICKERS, pixelArt(), renderNftSticker(), STICKER_THEMES, THEMES

### Community 117 - "course.js"
Cohesion: 0.38
Nodes (6): levelMeterHtml(), load(), params, programId, renderNotFound(), root

### Community 118 - "matchbrackets.js"
Cohesion: 0.52
Nodes (5): bracketRegex(), doMatchBrackets(), findMatchingBracket(), matchBrackets(), scanForBracket()

### Community 119 - "shell.js"
Cohesion: 0.57
Nodes (5): tokenBase(), tokenHeredoc(), tokenize(), tokenString(), tokenStringStart()

### Community 120 - "user-handle.js"
Cohesion: 0.83
Nodes (3): esc(), handleLink(), profileUrl()

### Community 121 - "room-stage.test.js"
Cohesion: 0.60
Nodes (3): demoChipLabel(), pickStagedScreenId(), root

### Community 122 - "admin-errors-panel.js"
Cohesion: 0.47
Nodes (3): esc(), fmtDate(), renderErrorsPanel()

### Community 123 - "admin-messages-panel.js"
Cohesion: 0.47
Nodes (3): dateLabel(), esc(), renderMessagesPanel()

### Community 124 - "admin-quiz-panel.js"
Cohesion: 0.53
Nodes (4): bindQuizzesPanelEvents(), esc(), questionBlock(), renderQuizzesPanel()

### Community 125 - "admin-storage-panel.js"
Cohesion: 0.60
Nodes (3): bindStoragePanelEvents(), esc(), renderStoragePanel()

### Community 126 - "content-view.js"
Cohesion: 0.40
Nodes (3): params, targetId, targetType

### Community 127 - "site-header.js"
Cohesion: 0.31
Nodes (10): bindHeaderMotion(), bindSiteSearch(), ensureSearchOverlay(), initSiteHeader(), MAIN_LINKS, renderMainNavLinks(), renderSearchBlock(), renderSiteHeader() (+2 more)

### Community 128 - "challenge-stage.service.js"
Cohesion: 0.11
Nodes (25): deleteChallenge(), getChallengeStages(), listChallenges(), updateChallenge(), assertCanManage(), assertOwnership(), complete(), deleteAdmin() (+17 more)

### Community 129 - "docker-entrypoint.sh"
Cohesion: 0.50
Nodes (3): HOME, docker-entrypoint.sh script, USER

### Community 138 - "errors.js"
Cohesion: 0.09
Nodes (19): removePersonNote(), followStudent(), unfollowStudent(), getContentEditor(), getContentStatus(), parseTarget(), saveContent(), areConnected() (+11 more)

### Community 139 - "circuits-lab.js"
Cohesion: 0.42
Nodes (11): createFromLink(), createFromTemplate(), esc(), initCircuitsLab(), renderList(), renderMain(), renderShell(), runDiagnose() (+3 more)

### Community 140 - "code-ide.js"
Cohesion: 0.15
Nodes (24): buildFileTree(), commandCatalog(), commentPrefix(), completions(), createHistoryStore(), get(), key(), list() (+16 more)

### Community 141 - "external-manual.service.js"
Cohesion: 0.07
Nodes (52): getExternalManual(), searchManuals(), searchSite(), cache, cleanText(), clearDigitalOceanCache(), decodeEntities(), fetchJson() (+44 more)

### Community 142 - "osint-importer.service.js"
Cohesion: 0.15
Nodes (21): CHUNK_SIZE, DELIMITERS, delimiterScore(), detectDelimiter(), detectEncoding(), detectHeader(), detectSource(), ftsBody() (+13 more)

### Community 144 - "sandbox.service.js"
Cohesion: 0.21
Nodes (20): allocatePort(), buildSandboxRunArgs(), detectSelfContainerId(), dockerCopySource(), execDockerWithStdin(), execFileAsync, isSandboxEnabled(), LANGUAGES (+12 more)

### Community 176 - "logging.js"
Cohesion: 0.10
Nodes (5): HextileDecoder, DataChannel, TODO: make this just use set with views when using a ArrayBuffer to store the rQ, rawChannelProps, ReadyStates

### Community 177 - "timezone.js"
Cohesion: 0.39
Nodes (5): formatInSiteTz(), getSiteLocale(), getSiteTimeZone(), LOCALE_TZ, timezoneLabel()

### Community 178 - "upload.js"
Cohesion: 0.10
Nodes (17): requireRole(), CHAT_MIME_EXT, chatStorage, CTF_BLOCKED_EXTENSIONS, ctfStorage, DANGEROUS_UPLOAD_EXT, ensureDir(), OSINT_ALLOWED_EXT (+9 more)

### Community 179 - "tunnel.service.js"
Cohesion: 0.21
Nodes (16): router, tunnelLimiter, agentRelayRequest(), directProxyRequest(), ensureAccessToken(), handleTunnelProxy(), isPrivateHost(), lookupToken() (+8 more)

### Community 180 - "ingest-osint-dumps.js"
Cohesion: 0.17
Nodes (9): conn, copied, dbPath, execFileAsync, extractZipCsv(), inboxDir, root, seen (+1 more)

### Community 181 - "admin-planner-panel.js"
Cohesion: 0.43
Nodes (6): bindPlannerPanelEvents(), esc(), loadPlannerData(), PRIORITY_LABEL, renderPlannerPanel(), STATUS_LABEL

### Community 184 - "osint-parquet-search.py"
Cohesion: 0.70
Nodes (4): _digits(), _fail(), main(), _quote()

### Community 185 - "admin-telegram-panel.js"
Cohesion: 0.29
Nodes (15): bindTelegramPanelEvents(), catLabel(), collectSteps(), esc(), fillChatSelect(), fillHwMulti(), fmtBytes(), hydrateTelegramDialogs() (+7 more)

### Community 186 - "db/index.js"
Cohesion: 0.11
Nodes (19): clearErrors(), reportClientError(), db, dbDir, SCHEMA, buildSections(), buildTrackCourse(), callout() (+11 more)

### Community 187 - "getLine"
Cohesion: 0.06
Nodes (42): addMarkedSpan(), attachMarkedSpans(), bind(), callBlankLine(), cleanUpLine(), copyHistoryArray(), copyState(), countColumn() (+34 more)

### Community 189 - "Keyboard"
Cohesion: 0.18
Nodes (7): Keyboard, _capturedElemChanged(), _captureObserver, _captureProxy(), releaseCapture(), setCapture(), stopEvent()

### Community 191 - "ZRLEDecoder"
Cohesion: 0.19
Nodes (3): TODO: reduce number of calculations inside loop, ZRLEDecoder, Inflate

### Community 195 - "user-bot.js"
Cohesion: 0.38
Nodes (5): ADMIN_ACTIONS, answerFor(), esc(), initUserBot(), STUDENT_ACTIONS

### Community 197 - "defineOptions"
Cohesion: 0.13
Nodes (17): attachDoc(), clearCaches(), clearLineMeasurementCache(), clearLineMeasurementCacheFor(), configureMouse(), defaultSpecialCharPlaceholder(), defineOptions(), option() (+9 more)

### Community 199 - "admin-osint-panel.js"
Cohesion: 0.43
Nodes (6): bindOsintPanelEvents(), esc(), fmtSize(), pollJob(), renderOsintPanel(), uploadFile()

### Community 200 - "RSAAESAuthenticationState"
Cohesion: 0.11
Nodes (4): RA2Cipher, RSAAESAuthenticationState, EventTargetMixin, encodeUTF8()

### Community 201 - "md5.js"
Cohesion: 0.31
Nodes (12): add(), cmn(), ff(), gg(), hh(), ii(), M(), MD5() (+4 more)

### Community 205 - "des.js"
Cohesion: 0.14
Nodes (11): DES, PC2, SP1, SP2, SP3, SP4, SP5, SP6 (+3 more)

### Community 207 - "u8ArrayToBigInt"
Cohesion: 0.36
Nodes (4): bigIntToU8Array(), modPow(), u8ArrayToBigInt(), DHCipher

### Community 208 - "._handleGesture"
Cohesion: 0.16
Nodes (4): keyEvent(), pointerEvent(), QEMUExtendedKeyEvent(), clientToElement()

### Community 209 - "config/index.js"
Cohesion: 0.12
Nodes (9): databasePath, __dirname, homeDuckdb, INSECURE_JWT_SECRETS, jwtSecret, osintDir, osintExplorerDir, repoRoot (+1 more)

### Community 211 - "direction.service.js"
Cohesion: 0.19
Nodes (15): createDirection(), deleteDirection(), listDirections(), updateDirection(), getDirections(), getPublicProgramPage(), create(), getAll() (+7 more)

### Community 214 - "ctf.service.js"
Cohesion: 0.21
Nodes (9): stopCtf(), MULTISTAGE_EXAMPLES, CTF_IMAGE(), ensureChallengeStages(), ensureCtfMetadata(), ensureExampleChallenges(), EXTRA_PORT_SPECS, LEGACY_IMAGES (+1 more)

### Community 215 - "lab-console.js"
Cohesion: 0.48
Nodes (6): connect(), screen, setStatus(), showMock(), statusEl, wsUrl()

### Community 222 - "advanceOrStartFlow"
Cohesion: 0.26
Nodes (12): advanceOrStartFlow(), audienceOk(), clearSession(), findTriggeredFlow(), flowById(), getSession(), listFlows(), parseJson() (+4 more)

### Community 223 - "._negotiateServerInit"
Cohesion: 0.20
Nodes (4): clientEncodings(), fbUpdateRequest(), pixelFormat(), decodeUTF8()

### Community 224 - "getTelegramConfig"
Cohesion: 0.28
Nodes (9): addHwChat(), startFlow(), updateSettings(), getTelegramConfig(), getTelegramSettingsPublic(), loadTelegramRaw(), maskPhone(), saveTelegramSettings() (+1 more)

### Community 225 - "normalizePhrase"
Cohesion: 0.50
Nodes (4): audienceMatches(), matchKeyword(), matchRules(), normalizePhrase()

## Knowledge Gaps
- **434 isolated node(s):** `__dirname`, `markerPath`, `repoRoot`, `./server/config/index.js`, `PORT` (+429 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Cursor` connect `Cursor` to `rfb.js`, `browser.js`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Why does `done()` connect `registerEventHandlers` to `Cursor`, `cmp`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Why does `db` connect `db/index.js` to `challenge-stage.service.js`, `admin.controller.js`, `api.controller.js`, `config`, `webpush.service.js`, `content.service.js`, `errors.js`, `external-manual.service.js`, `ctf-demo.controller.js`, `code-workspace.service.js`, `stats.service.js`, `circuits.service.js`, `crm.service.js`, `lab.service.js`, `support.service.js`, `telegram-bot.service.js`, `middleware/auth.js`, `marketing.service.js`, `task.service.js`, `storage.service.js`, `group.service.js`, `payment.service.js`, `tab-access.service.js`, `tunnel.service.js`, `admin.service.js`, `osint-explorer.service.js`, `telegram-ops.service.js`, `schedule.service.js`, `git-oauth.service.js`, `telegram.controller.js`, `settings.service.js`, `lab-agent.service.js`, `direction.service.js`, `server/index.js`, `ctf.service.js`, `referral.service.js`, `calendar.service.js`, `recording.service.js`, `chat.service.js`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `addEditorMethods()` (e.g. with `onKeyDown()` and `onKeyUp()`) actually correct?**
  _`addEditorMethods()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `__dirname`, `markerPath`, `repoRoot` to the rest of the system?**
  _434 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `codemirror.js` be split into smaller, more focused modules?**
  _Cohesion score 0.03773584905660377 - nodes in this community are weakly interconnected._
- **Should `javascript.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08878602987586787 - nodes in this community are weakly interconnected._