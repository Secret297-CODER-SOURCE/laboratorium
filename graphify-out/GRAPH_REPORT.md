# Graph Report - laboratorium  (2026-12-06)

## Corpus Check
- 267 files · ~342,439 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 3736 nodes · 9115 edges · 202 communities (182 shown, 20 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 304 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `eadff91f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- codemirror.js
- javascript.js
- admin.controller.js
- dashboard.js
- api.controller.js
- db/index.js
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
- quiz.service.js
- getLine
- crm.service.js
- groups-chat.js
- clike.js
- code-editor.js
- admin.js
- lab.service.js
- content-builder.js
- theme-engine.js
- app.js
- defineOptions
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
- chat.service.js
- notifications.js
- payment.service.js
- config/index.js
- tab-access.service.js
- seed.js
- admin.service.js
- osint-explorer.service.js
- referral.service.js
- admin-traffic-panel.js
- recordings.js
- SEO-аналіз laboratorium. (школа IT / кібербезпеки)
- xml.js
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
- .focus
- script.js
- css.js
- lab-agent.service.js
- admin-attendance-panel.js
- admin-ctf-panel.js
- admin-labs-panel.js
- renderDialog
- closebrackets.js
- group.service.js
- code.controller.js
- ctf.service.js
- Проблеми (від критичних до косметичних)
- admin-groups-panel.js
- manual.js
- unified-calendar.js
- conference.service.js
- calendar.service.js
- attendance.service.js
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
- conference.controller.js
- chat.controller.js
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
- express-rate-limit
- circuits-lab.js
- code-ide.js
- external-manual.service.js
- osint-importer.service.js
- coturn/entrypoint.sh
- sandbox.service.js
- i18n-en.js
- restart.sh
- helmet
- timezone.js
- upload.js
- tunnel.service.js
- ingest-osint-dumps.js
- admin-planner-panel.js
- errors.js
- seed-course-content.js
- osint-parquet-search.py
- admin-telegram-panel.js
- getContextBefore
- better-sqlite3
- schedule.controller.js
- server/index.js
- access-policy.service.js
- telegram-account.test.js
- multer
- user-bot.js
- header-strip.test.js
- admin-osint-panel.js
- socket.io
- teleproto
- web-push
- cors

## God Nodes (most connected - your core abstractions)
1. `addEditorMethods()` - 69 edges
2. `cont()` - 61 edges
3. `db` - 61 edges
4. `ValidationError` - 52 edges
5. `config` - 43 edges
6. `NotFoundError` - 41 edges
7. `getLine()` - 40 edges
8. `pass()` - 38 edges
9. `Pos()` - 36 edges
10. `registerEventHandlers()` - 35 edges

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
- 3-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge-stage.service.js -> server/db/index.js`
- 3-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge.service.js -> server/db/index.js`
- 3-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/lab-agent.service.js -> server/db/index.js`
- 3-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/settings.service.js -> server/db/index.js`
- 3-file cycle: `server/services/ctf-demo.service.js -> server/services/lab-agent.service.js -> server/utils/publicUrl.js -> server/services/ctf-demo.service.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge-stage.service.js -> server/services/bounty.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge-stage.service.js -> server/services/ctf-activity.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge.service.js -> server/services/challenge-stage.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge.service.js -> server/services/ctf-activity.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/lab-agent.service.js -> server/services/settings.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/utils/publicUrl.js -> server/services/ctf-demo.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/utils/publicUrl.js -> server/services/settings.service.js -> server/db/index.js`
- 4-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/utils/publicUrl.js -> server/services/tunnel.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge.service.js -> server/services/challenge-stage.service.js -> server/services/bounty.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/challenge.service.js -> server/services/challenge-stage.service.js -> server/services/ctf-activity.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/lab-agent.service.js -> server/utils/publicUrl.js -> server/services/ctf-demo.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/lab-agent.service.js -> server/utils/publicUrl.js -> server/services/settings.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/services/lab-agent.service.js -> server/utils/publicUrl.js -> server/services/tunnel.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/utils/publicUrl.js -> server/services/ctf-demo.service.js -> server/services/lab-agent.service.js -> server/db/index.js`
- 5-file cycle: `server/db/index.js -> server/services/ctf.service.js -> server/utils/publicUrl.js -> server/services/tunnel-url.service.js -> server/services/settings.service.js -> server/db/index.js`

## Communities (202 total, 20 thin omitted)

### Community 0 - "codemirror.js"
Cohesion: 0.04
Nodes (86): buildCollapsedSpan(), buildLineContent(), buildLineElement(), buildToken(), buildTokenBadBidi(), classTest(), clearEmptySpans(), collapsedSpanAround() (+78 more)

### Community 1 - "javascript.js"
Cohesion: 0.09
Nodes (92): afterExport(), afterImport(), afterprop(), afterType(), arrayLiteral(), arrowBody(), arrowBodyNoComma(), block() (+84 more)

### Community 2 - "admin.controller.js"
Cohesion: 0.04
Nodes (38): addGroupMembers(), addPersonNote(), adminDeleteVm(), adminLinkVm(), adminResetVm(), adminStartVm(), adminStopVm(), adminTransferVm() (+30 more)

### Community 3 - "dashboard.js"
Cohesion: 0.06
Nodes (77): addPortFlow(), ALL_TABS, APPLICATION_STATUS_LABELS, applyCtfFilters(), applyLabSubtab(), ARTICLE_STATUS_LABELS, bindCtfFiltersOnce(), clearCtfTimers() (+69 more)

### Community 4 - "api.controller.js"
Cohesion: 0.07
Nodes (44): createManual(), deleteManual(), listManuals(), returnManualToDraft(), updateManual(), createManual(), createManualComment(), deleteManual() (+36 more)

### Community 5 - "db/index.js"
Cohesion: 0.08
Nodes (51): config, approveTask(), createUser(), updateApplication(), completeChallenge(), enroll(), submitApplication(), submitQuiz() (+43 more)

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
Nodes (45): createProgram(), deleteProgram(), listPrograms(), updateProgram(), getContentView(), getManualBySlug(), getPrograms(), updateEnrollmentProgress() (+37 more)

### Community 10 - "registerEventHandlers"
Cohesion: 0.07
Nodes (41): addModifierNames(), clearDragCursor(), clickInGutter(), clickRepeat(), contextMenuInGutter(), delayBlurEvent(), dispatchKey(), dispatchKeyInner() (+33 more)

### Community 11 - "cmp"
Cohesion: 0.10
Nodes (32): applyTextInput(), bidiSimplify(), cmp(), contains(), deleteNearSelection(), drawSelectionRange(), ensureCursorVisible(), extendRange() (+24 more)

### Community 12 - "getLabPublicConfig"
Cohesion: 0.23
Nodes (21): listCtfForUser(), startChallenge(), getPublicInfra(), deployDocker(), restoreDockerBackup(), stopDocker(), getLabPublicConfig(), appBaseUrl() (+13 more)

### Community 13 - "markText"
Cohesion: 0.09
Nodes (44): addLineWidget(), addToScrollTop(), adjustScrollWhenAboveVisible(), adjustView(), buildViewArray(), changeLine(), collapsedSpanAtEnd(), collapsedSpanAtSide() (+36 more)

### Community 14 - "ctf-demo.controller.js"
Cohesion: 0.10
Nodes (44): BLOCK_PALETTE, esc(), GRADIENTS, renderBlock(), renderCardIcon(), renderPage(), renderSectionIcon(), textToHtml() (+36 more)

### Community 15 - "code-workspace.service.js"
Cohesion: 0.09
Nodes (56): assertCanUse(), assertRunRateLimit(), canUseSandbox(), clearWorkspaceFiles(), create(), createGitCommit(), DEFAULT_FILES, ensureGitRepository() (+48 more)

### Community 16 - "proxmox.service.js"
Cohesion: 0.28
Nodes (25): agentExec(), agentListDir(), agentReadFile(), agentWriteFile(), cfg(), cloneVm(), createSnapshot(), deleteSnapshot() (+17 more)

### Community 17 - "stats.service.js"
Cohesion: 0.28
Nodes (14): getQuizStats(), getStatsOverview(), getStudentStats(), getTaskStats(), assertQuizInScope(), assertStudentInScope(), assertTaskInScope(), getOverview() (+6 more)

### Community 18 - "setup.js"
Cohesion: 0.11
Nodes (27): api(), createUserDirect(), __dirname, loginAs(), randSuffix(), scratchDbDir, setTestEnv(), startServer() (+19 more)

### Community 19 - "circuits.service.js"
Cohesion: 0.13
Nodes (15): assertCanUse(), canUseCircuits(), create(), createFromTemplate(), diagnose(), getInfo(), getOne(), getOwned() (+7 more)

### Community 20 - "quiz.service.js"
Cohesion: 0.21
Nodes (13): getQuiz(), listQuizzes(), listQuizzes(), getStudentGroupIds(), canAccessQuiz(), getForStudent(), listForStudent(), listForTeacher() (+5 more)

### Community 21 - "getLine"
Cohesion: 0.05
Nodes (64): addChangeToHistory(), addSelectionToHistory(), adjustForChange(), attachLocalSpans(), badPos(), changeEnd(), cleanUpLine(), clearSelectionEvents() (+56 more)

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
Cohesion: 0.13
Nodes (25): getVmSystem(), runAutoBackupCycle(), adminListLabs(), createDockerBackup(), createVmBackup(), deleteDockerBackup(), deleteVmBackup(), getLabOverview() (+17 more)

### Community 28 - "content-builder.js"
Cohesion: 0.13
Nodes (29): addBlock(), bindCanvasDelegation(), bindPropEvents(), defaultBlock(), ensureSections(), getSelectedBlock(), isStaff, levelSelected() (+21 more)

### Community 29 - "theme-engine.js"
Cohesion: 0.15
Nodes (25): EDGES, ensureCanvas(), ensureFaviconLink(), FACES, initFavicon(), parseRgb(), renderFavicon(), rgba() (+17 more)

### Community 30 - "app.js"
Cohesion: 0.10
Nodes (27): createApp(), __dirname, escapeHtml(), injectAssetVersion(), publicDir, renderCourseBlock(), renderCourseContent(), sendCoursePage() (+19 more)

### Community 31 - "defineOptions"
Cohesion: 0.08
Nodes (44): alignHorizontally(), attachDoc(), calculateScrollPos(), clearCaches(), clearLineMeasurementCache(), clearLineMeasurementCacheFor(), compensateForHScroll(), configureMouse() (+36 more)

### Community 32 - "public/auth.js"
Cohesion: 0.16
Nodes (23): api(), clearSession(), getHomeForRole(), getSiteHome(), getToken(), getUser(), guardSite(), handleSessionError() (+15 more)

### Community 33 - "support.service.js"
Cohesion: 0.10
Nodes (30): createSupportTemplate(), deleteSupportTemplate(), getSupportInboxSummary(), getSupportThread(), listSupportTemplates(), listSupportThreads(), replyToSupportThread(), updateSupportThreadStatus() (+22 more)

### Community 34 - "laboratorium. — деплой на сервер (Docker)"
Cohesion: 0.06
Nodes (30): 1. Клонування та `.env`, 2. Запуск (одна команда), 3. Архітектура контейнерів, 4. HTTPS та оновлення сертифікатів, 5. CTF-образ (якщо потрібен), 6. Дані та бекапи, 7. Оновлення версії, 8. Типові проблеми (+22 more)

### Community 35 - "lab-tools.js"
Cohesion: 0.18
Nodes (28): activeProject(), applyCodecLive(), chainOptionsHtml(), chainTextFor(), codecChip(), DIFF, downloadProject(), esc() (+20 more)

### Community 36 - "telegram-bot.service.js"
Cohesion: 0.08
Nodes (54): getStudentSchedule(), listStudentSchedule(), listStudentLessons(), adminReply(), cfg(), commandName(), countSafe(), formatMonitorText() (+46 more)

### Community 37 - "middleware/auth.js"
Cohesion: 0.22
Nodes (12): authRequired(), loadAccessFlags(), requireUnrestricted(), BYPASS_ROLES, requirePlatformAccess(), requireAnyTab(), requireTab(), authLimiter (+4 more)

### Community 38 - "osint-maltego.js"
Cohesion: 0.11
Nodes (33): addHitToGraph(), addManualEntity(), applicableTransforms(), applyLocalTransform(), applyNamedLayout(), cloneGraph(), demoGraph(), detectEntityType() (+25 more)

### Community 39 - "marketing.service.js"
Cohesion: 0.13
Nodes (26): createMarketingCampaign(), getAccessLog(), updateMarketingCampaign(), recordAnalyticsEvent(), ACCESS_RETENTION_DAYS, ACCESS_SORT, accessFilter(), analyticsDimension() (+18 more)

### Community 40 - "task.service.js"
Cohesion: 0.14
Nodes (29): getDashboard(), getStudentPublicProfile(), listTasks(), getStudentMemberRoles(), getBountyLog(), getUserRank(), getAllForUser(), listStudentGroupContent() (+21 more)

### Community 41 - "auth.controller.js"
Cohesion: 0.16
Nodes (15): completeGoogleCallback(), cookieValue(), createHashSha256(), fetchGoogleKeys(), forgotPassword(), googleFlows, googleGrants, login() (+7 more)

### Community 42 - "storage.service.js"
Cohesion: 0.06
Nodes (48): chain(), addNote(), getById(), getNotes(), progress(), stream(), upload(), createStorageServer() (+40 more)

### Community 43 - "addEditorMethods"
Cohesion: 0.07
Nodes (56): addEditorMethods(), addMarkedSpan(), attachMarkedSpans(), boxIsAfter(), charCoords(), charWidth(), clipLine(), cmpCoords() (+48 more)

### Community 44 - "ice.service.js"
Cohesion: 0.39
Nodes (7): buildPrivateIceServers(), getIceServersForUser(), isPrivateTurnReachable(), normalizeTurnHost(), PUBLIC_TURN_FALLBACK, reachabilityCache, tcpReachable()

### Community 45 - "conferences.js"
Cohesion: 0.12
Nodes (19): allConferences, closeCreateModal(), confCardHTML(), confTabs, DAYS_SHORT, loadConferences(), modal, MONTHS (+11 more)

### Community 46 - "lab.controller.js"
Cohesion: 0.10
Nodes (12): addVmPort(), getCtfActivity(), getLabOverview(), listCtf(), listVmPorts(), removeVmPort(), resetVm(), startCtf() (+4 more)

### Community 47 - "chat.service.js"
Cohesion: 0.20
Nodes (20): assertChannelAccess(), canStartDm(), ensureGroupChannel(), getGroupChannel(), getGroupRanking(), getInbox(), getLastMessage(), getMessages() (+12 more)

### Community 48 - "notifications.js"
Cohesion: 0.24
Nodes (18): connectSocket(), esc(), fmtTime(), initNotificationBell(), loadAudienceOptions(), loadInitial(), loadMore(), notifications (+10 more)

### Community 49 - "payment.service.js"
Cohesion: 0.12
Nodes (28): deleteBillingPayment(), getBillingOverview(), updateBillingUser(), getBillingStatus(), listMyApplications(), getPersonProfile(), listForUser(), runCheck() (+20 more)

### Community 50 - "config/index.js"
Cohesion: 0.09
Nodes (10): databasePath, __dirname, INSECURE_JWT_SECRETS, jwtSecret, osintDir, repoRoot, root, optionalAuth() (+2 more)

### Community 51 - "tab-access.service.js"
Cohesion: 0.11
Nodes (30): createDirection(), deleteDirection(), listDirections(), updateDirection(), getDirections(), getPublicProgramPage(), getTabAccess(), create() (+22 more)

### Community 52 - "seed.js"
Cohesion: 0.21
Nodes (16): announceOwnerCredentials(), bootstrapAdmin(), CHALLENGES, ensureAllPrograms(), ensureDirections(), ensureExtraPrograms(), ensureOwner(), ensureTestStudent() (+8 more)

### Community 53 - "admin.service.js"
Cohesion: 0.12
Nodes (24): freezeUser(), getOverview(), listApplications(), restrictUser(), getLeaderboard(), assertCanTargetUser(), deleteUser(), getDeveloperInfo() (+16 more)

### Community 54 - "osint-explorer.service.js"
Cohesion: 0.10
Nodes (36): catalogForStudent(), collectLocalSources(), createInvestigation(), deleteDataset(), enqueue(), enqueueImport(), enqueueInboxFile(), enqueueUpload() (+28 more)

### Community 55 - "referral.service.js"
Cohesion: 0.16
Nodes (19): getMarketingOverview(), updateReferralSettings(), getMyReferralSummary(), getOwnerOverview(), assignReferrerToUser(), awardForApprovedApplication(), consumeCredits(), ensureProgramCode() (+11 more)

### Community 56 - "admin-traffic-panel.js"
Cohesion: 0.28
Nodes (13): bars(), bindTrafficPanel(), DEVICE_LABELS, donut(), esc(), EVENT_LABELS, label(), lineChart() (+5 more)

### Community 57 - "recordings.js"
Cohesion: 0.28
Nodes (15): escapeHtml(), flushWatchProgress(), formatDuration(), formatTimestamp(), handleNoteAction(), load(), loadRecording(), playableRecordings() (+7 more)

### Community 58 - "SEO-аналіз laboratorium. (школа IT / кібербезпеки)"
Cohesion: 0.29
Nodes (6): SEO-аналіз laboratorium. (школа IT / кібербезпеки), Висновок, Пріоритетні запити (семантика), Чого свідомо уникали, Що вже прокачано в коді, Що дає ріст у видачі далі (поза кодом)

### Community 59 - "xml.js"
Cohesion: 0.20
Nodes (16): attrContinuedState(), attrEqState(), attrState(), attrValueState(), closeState(), closeStateErr(), closeTagNameState(), doctype() (+8 more)

### Community 60 - "Adversarial security review — Laboratorium"
Cohesion: 0.13
Nodes (14): 10. Low — Login timing side-channel (email enumeration), 1. Critical — Hardcoded default credentials, always re-seeded, 2. Critical — Default JWT secret enables full auth forgery, 3. Critical — OS command injection via Docker `image` field, 4. Critical — Stored XSS via chat upload extension/MIME-type confusion, 5. High — CTF flag oracle: hardcoded flags leak via mock demo pages, 6. High — Mass assignment in conference creation, 7. Medium — IDOR: any user can read/stream/annotate any recording (+6 more)

### Community 61 - "dependencies"
Cohesion: 0.13
Nodes (15): bcryptjs, dotenv, jsonwebtoken, nodemailer, dependencies, bcryptjs, dotenv, express (+7 more)

### Community 62 - "scripts"
Cohesion: 0.13
Nodes (15): scripts, ctf:build, ctf:deploy, deploy, dev, docker:build, docker:down, docker:prod:build (+7 more)

### Community 63 - "i18n.js"
Cohesion: 0.18
Nodes (10): applyTranslations(), bindLangSwitch(), currentLocale, DICTS, initI18n(), interpolate(), LOCALES, setLocale() (+2 more)

### Community 64 - "programs-section.js"
Cohesion: 0.27
Nodes (14): bindDossierToggles(), DIR_ACCENTS, DIR_ICONS, dirAccent(), directionsData, dirIcon(), esc(), initProgramsSection() (+6 more)

### Community 65 - "schedule.service.js"
Cohesion: 0.23
Nodes (16): listTasks(), getStats(), acknowledgeAbsence(), assertGroupManage(), createLesson(), deleteLesson(), getLessonById(), getScheduleStats() (+8 more)

### Community 66 - "git-oauth.service.js"
Cohesion: 0.18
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
Cohesion: 0.12
Nodes (27): getLabPublicSettings(), getProxmoxSettings(), getSmtpSettings(), provisionMissingLabs(), updateLabPublicSettings(), updateProxmoxSettings(), updateSettings(), provisionMissingStudents() (+19 more)

### Community 75 - "osint-parquet.service.js"
Cohesion: 0.24
Nodes (11): classifyColumn(), getParquetRecord(), HELPER, homeExplorer, parquetPaths(), pythonBin(), runHelper(), runtime (+3 more)

### Community 76 - ".focus"
Cohesion: 0.09
Nodes (25): activeElt(), addClass(), CodeMirror(), copyableRanges(), copyObj(), disableBrowserMagic(), docMethodOp(), endOperation() (+17 more)

### Community 77 - "script.js"
Cohesion: 0.19
Nodes (9): animateCounters(), draw(), escHtml(), heroStats, lines, loadLeaderboard(), project(), rotate() (+1 more)

### Community 78 - "css.js"
Cohesion: 0.23
Nodes (6): pass(), popAndPass(), ret(), tokenBase(), tokenParenthesized(), tokenString()

### Community 79 - "lab-agent.service.js"
Cohesion: 0.24
Nodes (18): buildDemoLabUrl(), agentRequest(), allocatePorts(), backupContainer(), collectUsedPorts(), deleteBackupImage(), deployContainer(), ensureCtfImageBuilt() (+10 more)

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

### Community 85 - "group.service.js"
Cohesion: 0.20
Nodes (20): updateGroupMemberRole(), getTeacherDashboard(), addGroupMembers(), assertTeacherAccess(), createGroup(), deleteGroup(), getGroupById(), getTeacherStudents() (+12 more)

### Community 87 - "ctf.service.js"
Cohesion: 0.21
Nodes (9): stopCtf(), MULTISTAGE_EXAMPLES, CTF_IMAGE(), ensureChallengeStages(), ensureCtfMetadata(), ensureExampleChallenges(), EXTRA_PORT_SPECS, LEGACY_IMAGES (+1 more)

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

### Community 93 - "conference.service.js"
Cohesion: 0.17
Nodes (20): upcoming(), logEvent(), cancel(), conferenceVisibilitySql(), create(), end(), generateRoomCode(), getById() (+12 more)

### Community 94 - "calendar.service.js"
Cohesion: 0.16
Nodes (22): conferenceEvent(), createEvent(), deleteEvent(), lessonEvent(), listAdminEvents(), listStudentEvents(), requestedMonth(), syncCtfEvents() (+14 more)

### Community 95 - "attendance.service.js"
Cohesion: 0.29
Nodes (7): getGroupOverview(), assertConferenceManage(), computeUserAttendance(), getConferenceAttendance(), getGroupAttendanceOverview(), parseSqliteDate(), secondsBetween()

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

### Community 106 - "conference.controller.js"
Cohesion: 0.16
Nodes (8): getByCode(), getById(), getMessages(), schedule(), assertCanAccessConference(), getByRoomCode(), getParticipants(), getSchedule()

### Community 107 - "chat.controller.js"
Cohesion: 0.20
Nodes (5): createDm(), getGroupChannel(), getMessages(), uploadMedia(), chatUploadUrl()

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
Cohesion: 0.10
Nodes (27): deleteChallenge(), getChallengeStages(), listChallenges(), updateChallenge(), assertCanManage(), assertOwnership(), complete(), deleteAdmin() (+19 more)

### Community 129 - "docker-entrypoint.sh"
Cohesion: 0.50
Nodes (3): HOME, docker-entrypoint.sh script, USER

### Community 139 - "circuits-lab.js"
Cohesion: 0.42
Nodes (11): createFromLink(), createFromTemplate(), esc(), initCircuitsLab(), renderList(), renderMain(), renderShell(), runDiagnose() (+3 more)

### Community 140 - "code-ide.js"
Cohesion: 0.15
Nodes (24): buildFileTree(), commandCatalog(), commentPrefix(), completions(), createHistoryStore(), get(), key(), list() (+16 more)

### Community 141 - "external-manual.service.js"
Cohesion: 0.07
Nodes (51): getExternalManual(), searchSite(), cache, cleanText(), clearDigitalOceanCache(), decodeEntities(), fetchJson(), fetchText() (+43 more)

### Community 142 - "osint-importer.service.js"
Cohesion: 0.15
Nodes (21): CHUNK_SIZE, DELIMITERS, delimiterScore(), detectDelimiter(), detectEncoding(), detectHeader(), detectSource(), ftsBody() (+13 more)

### Community 144 - "sandbox.service.js"
Cohesion: 0.21
Nodes (20): allocatePort(), buildSandboxRunArgs(), detectSelfContainerId(), dockerCopySource(), execDockerWithStdin(), execFileAsync, isSandboxEnabled(), LANGUAGES (+12 more)

### Community 177 - "timezone.js"
Cohesion: 0.39
Nodes (5): formatInSiteTz(), getSiteLocale(), getSiteTimeZone(), LOCALE_TZ, timezoneLabel()

### Community 178 - "upload.js"
Cohesion: 0.11
Nodes (17): requireRole(), CHAT_MIME_EXT, chatStorage, CTF_BLOCKED_EXTENSIONS, ctfStorage, DANGEROUS_UPLOAD_EXT, ensureDir(), OSINT_ALLOWED_EXT (+9 more)

### Community 179 - "tunnel.service.js"
Cohesion: 0.27
Nodes (14): agentRelayRequest(), directProxyRequest(), ensureAccessToken(), handleTunnelProxy(), isPrivateHost(), lookupToken(), newToken(), parseSslipHost() (+6 more)

### Community 180 - "ingest-osint-dumps.js"
Cohesion: 0.17
Nodes (9): conn, copied, dbPath, execFileAsync, extractZipCsv(), inboxDir, root, seen (+1 more)

### Community 181 - "admin-planner-panel.js"
Cohesion: 0.43
Nodes (6): bindPlannerPanelEvents(), esc(), loadPlannerData(), PRIORITY_LABEL, renderPlannerPanel(), STATUS_LABEL

### Community 182 - "errors.js"
Cohesion: 0.08
Nodes (28): listArticles(), createArticle(), followStudent(), listArticles(), submitArticle(), unfollowStudent(), updateArticle(), assertAuthorAccess() (+20 more)

### Community 183 - "seed-course-content.js"
Cohesion: 0.26
Nodes (10): buildSections(), buildTrackCourse(), callout(), cards(), COURSES, heading(), run(), text() (+2 more)

### Community 184 - "osint-parquet-search.py"
Cohesion: 0.70
Nodes (4): _digits(), _fail(), main(), _quote()

### Community 185 - "admin-telegram-panel.js"
Cohesion: 0.52
Nodes (5): bindTelegramPanelEvents(), esc(), fillChatSelect(), hydrateTelegramDialogs(), renderTelegramPanel()

### Community 187 - "getContextBefore"
Cohesion: 0.20
Nodes (15): bind(), callBlankLine(), copyState(), save(), getContextBefore(), getLineStyles(), highlightLine(), highlightWorker() (+7 more)

### Community 189 - "schedule.controller.js"
Cohesion: 0.31
Nodes (5): createLesson(), deleteLesson(), notifyGroupAboutLesson(), reportAbsence(), updateLesson()

### Community 190 - "server/index.js"
Cohesion: 0.11
Nodes (18): clearErrors(), reportClientError(), app, io, server, startBackupScheduler(), schedule(), clear() (+10 more)

### Community 191 - "access-policy.service.js"
Cohesion: 0.23
Nodes (13): getAccessPolicy(), resetAccessPolicy(), saveAccessPolicy(), assertEnum(), deepMerge(), DEFAULT_POLICY, ENUMS, getPolicy() (+5 more)

### Community 195 - "user-bot.js"
Cohesion: 0.38
Nodes (5): ADMIN_ACTIONS, answerFor(), esc(), initUserBot(), STUDENT_ACTIONS

### Community 199 - "admin-osint-panel.js"
Cohesion: 0.43
Nodes (6): bindOsintPanelEvents(), esc(), fmtSize(), pollJob(), renderOsintPanel(), uploadFile()

## Knowledge Gaps
- **403 isolated node(s):** `__dirname`, `markerPath`, `repoRoot`, `./server/config/index.js`, `PORT` (+398 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ValidationError` connect `errors.js` to `challenge-stage.service.js`, `admin.controller.js`, `api.controller.js`, `db/index.js`, `webpush.service.js`, `content.service.js`, `external-manual.service.js`, `code-workspace.service.js`, `proxmox.service.js`, `sandbox.service.js`, `circuits.service.js`, `quiz.service.js`, `crm.service.js`, `lab.service.js`, `support.service.js`, `telegram-bot.service.js`, `marketing.service.js`, `task.service.js`, `storage.service.js`, `chat.service.js`, `payment.service.js`, `tab-access.service.js`, `admin.service.js`, `osint-explorer.service.js`, `referral.service.js`, `access-policy.service.js`, `schedule.service.js`, `git-oauth.service.js`, `telegram.controller.js`, `settings.service.js`, `lab-agent.service.js`, `group.service.js`, `ctf.service.js`, `conference.service.js`, `calendar.service.js`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Why does `db` connect `db/index.js` to `challenge-stage.service.js`, `admin.controller.js`, `api.controller.js`, `webpush.service.js`, `content.service.js`, `external-manual.service.js`, `ctf-demo.controller.js`, `code-workspace.service.js`, `stats.service.js`, `circuits.service.js`, `quiz.service.js`, `crm.service.js`, `lab.service.js`, `support.service.js`, `telegram-bot.service.js`, `middleware/auth.js`, `marketing.service.js`, `task.service.js`, `storage.service.js`, `chat.service.js`, `payment.service.js`, `tab-access.service.js`, `tunnel.service.js`, `admin.service.js`, `errors.js`, `seed-course-content.js`, `osint-explorer.service.js`, `referral.service.js`, `server/index.js`, `access-policy.service.js`, `schedule.service.js`, `git-oauth.service.js`, `telegram.controller.js`, `settings.service.js`, `lab-agent.service.js`, `group.service.js`, `ctf.service.js`, `conference.service.js`, `calendar.service.js`, `attendance.service.js`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Why does `NotFoundError` connect `errors.js` to `challenge-stage.service.js`, `admin.controller.js`, `api.controller.js`, `db/index.js`, `content.service.js`, `external-manual.service.js`, `code-workspace.service.js`, `stats.service.js`, `circuits.service.js`, `quiz.service.js`, `crm.service.js`, `lab.service.js`, `support.service.js`, `task.service.js`, `storage.service.js`, `chat.service.js`, `payment.service.js`, `tab-access.service.js`, `admin.service.js`, `osint-explorer.service.js`, `referral.service.js`, `schedule.service.js`, `git-oauth.service.js`, `group.service.js`, `ctf.service.js`, `conference.service.js`, `calendar.service.js`, `attendance.service.js`?**
  _High betweenness centrality (0.014) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `addEditorMethods()` (e.g. with `onKeyDown()` and `onKeyUp()`) actually correct?**
  _`addEditorMethods()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `__dirname`, `markerPath`, `repoRoot` to the rest of the system?**
  _403 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `codemirror.js` be split into smaller, more focused modules?**
  _Cohesion score 0.038644688644688646 - nodes in this community are weakly interconnected._
- **Should `javascript.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08878602987586787 - nodes in this community are weakly interconnected._