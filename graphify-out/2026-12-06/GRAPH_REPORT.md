# Graph Report - laboratorium  (2026-12-06)

## Corpus Check
- 268 files · ~342,816 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 3743 nodes · 9123 edges · 199 communities (177 shown, 22 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 304 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `97c28cb7`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- codemirror.js
- javascript.js
- admin.controller.js
- dashboard.js
- api.controller.js
- user.service.js
- room.js
- webpush.service.js
- lab-workbench.js
- content.service.js
- registerEventHandlers
- cmp
- getLabPublicConfig
- getLine
- ctf-demo.controller.js
- code-workspace.service.js
- proxmox.service.js
- stats.service.js
- setup.js
- circuits.service.js
- quiz.service.js
- Pos
- crm.service.js
- groups-chat.js
- clike.js
- code-editor.js
- admin.js
- lab.service.js
- content-builder.js
- theme-engine.js
- createApp
- defineOptions
- public/auth.js
- support.service.js
- laboratorium. — деплой на сервер (Docker)
- lab-tools.js
- telegram-bot.service.js
- app.js
- osint-maltego.js
- marketing.service.js
- task.service.js
- auth.controller.js
- storage.service.js
- coordsCharInner
- ice.service.js
- conferences.js
- ctf.service.js
- chat.service.js
- notifications.js
- payment.service.js
- config/index.js
- tab-access.service.js
- seed.js
- admin.service.js
- osint-explorer.service.js
- manual.service.js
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
- config
- osint-explorer.js
- admin-crm-panel.js
- admin-owner-panel.js
- admin-person-profile.js
- analytics.js
- portal.js
- python.js
- settings.service.js
- osint-parquet.service.js
- addEditorMethods
- script.js
- css.js
- lab-agent.service.js
- admin-attendance-panel.js
- admin-ctf-panel.js
- admin-labs-panel.js
- renderDialog
- closebrackets.js
- db/index.js
- program.service.js
- referral.service.js
- Проблеми (від критичних до косметичних)
- admin-groups-panel.js
- manual.js
- unified-calendar.js
- group.service.js
- calendar.service.js
- NotFoundError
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
- conference.service.js
- challenge-stage.service.js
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
- challenge.service.js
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
- access-policy.service.js
- timezone.js
- upload.js
- tunnel.service.js
- ingest-osint-dumps.js
- admin-planner-panel.js
- jsonwebtoken
- express
- osint-parquet-search.py
- admin-telegram-panel.js
- undici
- getContextBefore
- sync-osint-explorer.sh
- bcryptjs
- telegram-account.test.js
- PaymentRequiredError
- user-bot.js
- errors.js
- header-strip.test.js
- admin-osint-panel.js
- socket.io
- teleproto
- web-push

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

## Communities (199 total, 22 thin omitted)

### Community 0 - "codemirror.js"
Cohesion: 0.04
Nodes (83): alignHorizontally(), buildCollapsedSpan(), buildLineContent(), buildLineElement(), buildToken(), buildTokenBadBidi(), classTest(), cleanUpLine() (+75 more)

### Community 1 - "javascript.js"
Cohesion: 0.09
Nodes (92): afterExport(), afterImport(), afterprop(), afterType(), arrayLiteral(), arrowBody(), arrowBodyNoComma(), block() (+84 more)

### Community 2 - "admin.controller.js"
Cohesion: 0.04
Nodes (31): addGroupMembers(), addPersonNote(), adminDeleteVm(), adminLinkVm(), adminResetVm(), adminStartVm(), adminStopVm(), adminTransferVm() (+23 more)

### Community 3 - "dashboard.js"
Cohesion: 0.06
Nodes (77): addPortFlow(), ALL_TABS, APPLICATION_STATUS_LABELS, applyCtfFilters(), applyLabSubtab(), ARTICLE_STATUS_LABELS, bindCtfFiltersOnce(), clearCtfTimers() (+69 more)

### Community 4 - "api.controller.js"
Cohesion: 0.06
Nodes (45): listArticles(), createArticle(), createManual(), createManualComment(), deleteManual(), deleteManualComment(), enroll(), escapeXml() (+37 more)

### Community 5 - "user.service.js"
Cohesion: 0.16
Nodes (27): createUser(), updateApplication(), completeChallenge(), submitApplication(), submitQuiz(), updateProfile(), me(), submitFlag() (+19 more)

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
Cohesion: 0.10
Nodes (34): getContentView(), getManualBySlug(), getContentEditor(), getContentStatus(), parseTarget(), saveContent(), buildSections(), buildTrackCourse() (+26 more)

### Community 10 - "registerEventHandlers"
Cohesion: 0.05
Nodes (58): activeElt(), addClass(), addModifierNames(), clearDragCursor(), clickInGutter(), CodeMirror(), contextMenuInGutter(), copyableRanges() (+50 more)

### Community 11 - "cmp"
Cohesion: 0.10
Nodes (33): applyTextInput(), bidiSimplify(), clickRepeat(), cmp(), contains(), deleteNearSelection(), drawSelectionRange(), ensureCursorVisible() (+25 more)

### Community 12 - "getLabPublicConfig"
Cohesion: 0.25
Nodes (20): listCtfForUser(), startChallenge(), deployDocker(), restoreDockerBackup(), stopDocker(), getLabPublicConfig(), appBaseUrl(), attachSecureAccess() (+12 more)

### Community 13 - "getLine"
Cohesion: 0.06
Nodes (59): addLineWidget(), addToScrollTop(), adjustScrollWhenAboveVisible(), changeLine(), clipLine(), collapsedSpanAround(), collapsedSpanAtEnd(), collapsedSpanAtSide() (+51 more)

### Community 14 - "ctf-demo.controller.js"
Cohesion: 0.10
Nodes (44): BLOCK_PALETTE, esc(), GRADIENTS, renderBlock(), renderCardIcon(), renderPage(), renderSectionIcon(), textToHtml() (+36 more)

### Community 15 - "code-workspace.service.js"
Cohesion: 0.05
Nodes (58): getSandboxInfo(), assertCanUse(), assertRunRateLimit(), canUseSandbox(), clearWorkspaceFiles(), create(), createGitCommit(), DEFAULT_FILES (+50 more)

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
Cohesion: 0.16
Nodes (15): getQuiz(), listQuizzes(), listQuizzes(), getStudentGroupIds(), canAccessQuiz(), deleteQuiz(), getForStudent(), listForStudent() (+7 more)

### Community 21 - "Pos"
Cohesion: 0.07
Nodes (48): addChangeToHistory(), addSelectionToHistory(), adjustForChange(), attachLocalSpans(), badPos(), changeEnd(), clearSelectionEvents(), clipPos() (+40 more)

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
Cohesion: 0.09
Nodes (35): addVmPort(), getVmSystem(), listVmPorts(), removeVmPort(), runAutoBackupCycle(), startBackupScheduler(), schedule(), addExposedPort() (+27 more)

### Community 28 - "content-builder.js"
Cohesion: 0.13
Nodes (29): addBlock(), bindCanvasDelegation(), bindPropEvents(), defaultBlock(), ensureSections(), getSelectedBlock(), isStaff, levelSelected() (+21 more)

### Community 29 - "theme-engine.js"
Cohesion: 0.15
Nodes (25): EDGES, ensureCanvas(), ensureFaviconLink(), FACES, initFavicon(), parseRgb(), renderFavicon(), rgba() (+17 more)

### Community 30 - "createApp"
Cohesion: 0.17
Nodes (13): createApp(), escapeHtml(), injectAssetVersion(), renderCourseBlock(), renderCourseContent(), sendCoursePage(), sendHtmlPage(), setStaticCacheHeaders() (+5 more)

### Community 31 - "defineOptions"
Cohesion: 0.07
Nodes (47): adjustView(), attachDoc(), buildViewArray(), calculateScrollPos(), clearCaches(), configureMouse(), countDirtyView(), defaultSpecialCharPlaceholder() (+39 more)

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
Cohesion: 0.08
Nodes (54): getStudentSchedule(), listStudentSchedule(), listStudentLessons(), adminReply(), cfg(), commandName(), countSafe(), formatMonitorText() (+46 more)

### Community 37 - "app.js"
Cohesion: 0.13
Nodes (25): __dirname, publicDir, authRequired(), loadAccessFlags(), optionalAuth(), requireUnrestricted(), BYPASS_ROLES, requirePlatformAccess() (+17 more)

### Community 38 - "osint-maltego.js"
Cohesion: 0.11
Nodes (33): addHitToGraph(), addManualEntity(), applicableTransforms(), applyLocalTransform(), applyNamedLayout(), cloneGraph(), demoGraph(), detectEntityType() (+25 more)

### Community 39 - "marketing.service.js"
Cohesion: 0.13
Nodes (26): createMarketingCampaign(), getAccessLog(), updateMarketingCampaign(), recordAnalyticsEvent(), ACCESS_RETENTION_DAYS, ACCESS_SORT, accessFilter(), analyticsDimension() (+18 more)

### Community 40 - "task.service.js"
Cohesion: 0.18
Nodes (23): getStudentPublicProfile(), listTasks(), getAllForUser(), listCompletedCtf(), listDirectionSkills(), listSharedCompletedTasks(), approveTask(), assertStudentAssignment() (+15 more)

### Community 41 - "auth.controller.js"
Cohesion: 0.14
Nodes (16): completeGoogleCallback(), cookieValue(), createHashSha256(), fetchGoogleKeys(), forgotPassword(), googleFlows, googleGrants, login() (+8 more)

### Community 42 - "storage.service.js"
Cohesion: 0.06
Nodes (49): chain(), addNote(), getById(), getNotes(), progress(), stream(), upload(), createStorageServer() (+41 more)

### Community 43 - "coordsCharInner"
Cohesion: 0.09
Nodes (37): addMarkedSpan(), attachMarkedSpans(), boxIsAfter(), cmpCoords(), coordsBidiPart(), coordsBidiPartWrapped(), coordsCharInner(), cursorCoords() (+29 more)

### Community 44 - "ice.service.js"
Cohesion: 0.39
Nodes (7): buildPrivateIceServers(), getIceServersForUser(), isPrivateTurnReachable(), normalizeTurnHost(), PUBLIC_TURN_FALLBACK, reachabilityCache, tcpReachable()

### Community 45 - "conferences.js"
Cohesion: 0.12
Nodes (19): allConferences, closeCreateModal(), confCardHTML(), confTabs, DAYS_SHORT, loadConferences(), modal, MONTHS (+11 more)

### Community 46 - "ctf.service.js"
Cohesion: 0.09
Nodes (13): getLabOverview(), listCtf(), resetVm(), startCtf(), stopCtf(), MULTISTAGE_EXAMPLES, CTF_IMAGE(), ensureChallengeStages() (+5 more)

### Community 47 - "chat.service.js"
Cohesion: 0.12
Nodes (24): createDm(), getGroupChannel(), getMessages(), uploadMedia(), assertChannelAccess(), canStartDm(), chatUploadUrl(), ensureGroupChannel() (+16 more)

### Community 48 - "notifications.js"
Cohesion: 0.24
Nodes (18): connectSocket(), esc(), fmtTime(), initNotificationBell(), loadAudienceOptions(), loadInitial(), loadMore(), notifications (+10 more)

### Community 49 - "payment.service.js"
Cohesion: 0.14
Nodes (25): deleteBillingPayment(), getBillingOverview(), updateBillingUser(), getBillingStatus(), listMyApplications(), getPersonProfile(), listForUser(), addDays() (+17 more)

### Community 50 - "config/index.js"
Cohesion: 0.07
Nodes (30): databasePath, __dirname, homeDuckdb, INSECURE_JWT_SECRETS, jwtSecret, osintDir, osintExplorerDir, repoRoot (+22 more)

### Community 51 - "tab-access.service.js"
Cohesion: 0.11
Nodes (32): createDirection(), deleteDirection(), listDirections(), updateDirection(), getDirections(), getTabAccess(), requireAnyTab(), create() (+24 more)

### Community 52 - "seed.js"
Cohesion: 0.21
Nodes (16): announceOwnerCredentials(), bootstrapAdmin(), CHALLENGES, ensureAllPrograms(), ensureDirections(), ensureExtraPrograms(), ensureOwner(), ensureTestStudent() (+8 more)

### Community 53 - "admin.service.js"
Cohesion: 0.10
Nodes (27): freezeUser(), getOverview(), listApplications(), restrictUser(), getLeaderboard(), getStats(), assertCanTargetUser(), deleteUser() (+19 more)

### Community 54 - "osint-explorer.service.js"
Cohesion: 0.10
Nodes (35): catalogForStudent(), collectLocalSources(), createInvestigation(), deleteDataset(), enqueue(), enqueueImport(), enqueueInboxFile(), enqueueUpload() (+27 more)

### Community 55 - "manual.service.js"
Cohesion: 0.15
Nodes (26): createManual(), deleteManual(), listManuals(), returnManualToDraft(), updateManual(), addComment(), assertCanManage(), assertManualCommentAccess() (+18 more)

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
Nodes (15): better-sqlite3, cors, dotenv, helmet, multer, nodemailer, dependencies, better-sqlite3 (+7 more)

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

### Community 66 - "config"
Cohesion: 0.11
Nodes (17): config, router, tunnelLimiter, completeOAuth(), exchangeGithub(), exchangeGitlab(), flows, getAccessToken() (+9 more)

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
Nodes (27): getLabPublicSettings(), getProxmoxSettings(), getSmtpSettings(), updateLabPublicSettings(), updateProxmoxSettings(), updateSmtpSettings(), updateSettings(), resetTransporter() (+19 more)

### Community 75 - "osint-parquet.service.js"
Cohesion: 0.22
Nodes (13): classifyColumn(), configureParquet(), getParquetRecord(), HELPER, homeExplorer, isOnPath(), parquetPaths(), pythonBin() (+5 more)

### Community 76 - "addEditorMethods"
Cohesion: 0.13
Nodes (27): addEditorMethods(), charCoords(), charWidth(), coordsChar(), doc(), docMethodOp(), endOperation(), estimateCoords() (+19 more)

### Community 77 - "script.js"
Cohesion: 0.19
Nodes (9): animateCounters(), draw(), escHtml(), heroStats, lines, loadLeaderboard(), project(), rotate() (+1 more)

### Community 78 - "css.js"
Cohesion: 0.23
Nodes (6): pass(), popAndPass(), ret(), tokenBase(), tokenParenthesized(), tokenString()

### Community 79 - "lab-agent.service.js"
Cohesion: 0.22
Nodes (19): buildDemoLabUrl(), agentRequest(), allocatePorts(), backupContainer(), collectUsedPorts(), deleteBackupImage(), deployContainer(), ensureCtfImageBuilt() (+11 more)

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

### Community 85 - "db/index.js"
Cohesion: 0.06
Nodes (30): getCtfActivity(), db, dbDir, SCHEMA, app, io, server, runCheck() (+22 more)

### Community 86 - "program.service.js"
Cohesion: 0.14
Nodes (22): createProgram(), deleteProgram(), listPrograms(), updateProgram(), getPrograms(), getPublicProgramPage(), updateEnrollmentProgress(), create() (+14 more)

### Community 87 - "referral.service.js"
Cohesion: 0.16
Nodes (19): getMarketingOverview(), updateReferralSettings(), getMyReferralSummary(), getOwnerOverview(), assignReferrerToUser(), awardForApprovedApplication(), consumeCredits(), ensureProgramCode() (+11 more)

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

### Community 93 - "group.service.js"
Cohesion: 0.24
Nodes (18): updateGroupMemberRole(), addGroupMembers(), assertTeacherAccess(), createGroup(), deleteGroup(), getGroupById(), getUserGroups(), listAvailableStudents() (+10 more)

### Community 94 - "calendar.service.js"
Cohesion: 0.16
Nodes (22): conferenceEvent(), createEvent(), deleteEvent(), lessonEvent(), listAdminEvents(), listStudentEvents(), requestedMonth(), syncCtfEvents() (+14 more)

### Community 95 - "NotFoundError"
Cohesion: 0.24
Nodes (7): getGroupOverview(), assertConferenceManage(), computeUserAttendance(), getConferenceAttendance(), getGroupAttendanceOverview(), NotFoundError, parseSqliteDate()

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

### Community 106 - "conference.service.js"
Cohesion: 0.09
Nodes (29): getByCode(), getById(), getMessages(), schedule(), upcoming(), logEvent(), assertCanAccessConference(), canAccessConference() (+21 more)

### Community 107 - "challenge-stage.service.js"
Cohesion: 0.29
Nodes (10): assertStageUnlockedForUser(), assertUnlocked(), getAttachmentsRaw(), getChallenge(), getStagesAdmin(), getStagesRaw(), getUserStageView(), replaceStages() (+2 more)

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

### Community 128 - "challenge.service.js"
Cohesion: 0.18
Nodes (15): deleteChallenge(), getChallengeStages(), listChallenges(), updateChallenge(), assertCanManage(), assertOwnership(), complete(), deleteAdmin() (+7 more)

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
Nodes (52): getExternalManual(), searchManuals(), searchSite(), cache, cleanText(), clearDigitalOceanCache(), decodeEntities(), fetchJson() (+44 more)

### Community 142 - "osint-importer.service.js"
Cohesion: 0.15
Nodes (21): CHUNK_SIZE, DELIMITERS, delimiterScore(), detectDelimiter(), detectEncoding(), detectHeader(), detectSource(), ftsBody() (+13 more)

### Community 144 - "sandbox.service.js"
Cohesion: 0.21
Nodes (20): allocatePort(), buildSandboxRunArgs(), detectSelfContainerId(), dockerCopySource(), execDockerWithStdin(), execFileAsync, isSandboxEnabled(), LANGUAGES (+12 more)

### Community 176 - "access-policy.service.js"
Cohesion: 0.26
Nodes (12): getAccessPolicy(), resetAccessPolicy(), saveAccessPolicy(), assertEnum(), deepMerge(), DEFAULT_POLICY, ENUMS, getPolicy() (+4 more)

### Community 177 - "timezone.js"
Cohesion: 0.39
Nodes (5): formatInSiteTz(), getSiteLocale(), getSiteTimeZone(), LOCALE_TZ, timezoneLabel()

### Community 178 - "upload.js"
Cohesion: 0.11
Nodes (16): requireRole(), CHAT_MIME_EXT, CTF_BLOCKED_EXTENSIONS, ctfStorage, DANGEROUS_UPLOAD_EXT, ensureDir(), OSINT_ALLOWED_EXT, osintStorage (+8 more)

### Community 179 - "tunnel.service.js"
Cohesion: 0.27
Nodes (14): agentRelayRequest(), directProxyRequest(), ensureAccessToken(), handleTunnelProxy(), isPrivateHost(), lookupToken(), newToken(), parseSslipHost() (+6 more)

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
Cohesion: 0.52
Nodes (5): bindTelegramPanelEvents(), esc(), fillChatSelect(), hydrateTelegramDialogs(), renderTelegramPanel()

### Community 187 - "getContextBefore"
Cohesion: 0.20
Nodes (15): bind(), callBlankLine(), copyState(), save(), getContextBefore(), getLineStyles(), highlightLine(), highlightWorker() (+7 more)

### Community 195 - "user-bot.js"
Cohesion: 0.38
Nodes (5): ADMIN_ACTIONS, answerFor(), esc(), initUserBot(), STUDENT_ACTIONS

### Community 199 - "admin-osint-panel.js"
Cohesion: 0.43
Nodes (6): bindOsintPanelEvents(), esc(), fmtSize(), pollJob(), renderOsintPanel(), uploadFile()

## Knowledge Gaps
- **407 isolated node(s):** `__dirname`, `markerPath`, `repoRoot`, `./server/config/index.js`, `PORT` (+402 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `db` connect `db/index.js` to `challenge.service.js`, `api.controller.js`, `user.service.js`, `webpush.service.js`, `content.service.js`, `external-manual.service.js`, `ctf-demo.controller.js`, `code-workspace.service.js`, `stats.service.js`, `circuits.service.js`, `quiz.service.js`, `crm.service.js`, `lab.service.js`, `support.service.js`, `telegram-bot.service.js`, `app.js`, `marketing.service.js`, `task.service.js`, `storage.service.js`, `ctf.service.js`, `chat.service.js`, `access-policy.service.js`, `payment.service.js`, `config/index.js`, `tab-access.service.js`, `tunnel.service.js`, `admin.service.js`, `osint-explorer.service.js`, `manual.service.js`, `schedule.service.js`, `config`, `errors.js`, `settings.service.js`, `lab-agent.service.js`, `program.service.js`, `referral.service.js`, `group.service.js`, `calendar.service.js`, `NotFoundError`, `conference.service.js`, `challenge-stage.service.js`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Why does `ValidationError` connect `errors.js` to `challenge.service.js`, `admin.controller.js`, `api.controller.js`, `user.service.js`, `webpush.service.js`, `content.service.js`, `external-manual.service.js`, `code-workspace.service.js`, `proxmox.service.js`, `sandbox.service.js`, `circuits.service.js`, `quiz.service.js`, `crm.service.js`, `lab.service.js`, `support.service.js`, `telegram-bot.service.js`, `marketing.service.js`, `task.service.js`, `storage.service.js`, `ctf.service.js`, `chat.service.js`, `access-policy.service.js`, `payment.service.js`, `config/index.js`, `tab-access.service.js`, `admin.service.js`, `osint-explorer.service.js`, `manual.service.js`, `schedule.service.js`, `config`, `settings.service.js`, `lab-agent.service.js`, `db/index.js`, `program.service.js`, `referral.service.js`, `group.service.js`, `calendar.service.js`, `conference.service.js`, `challenge-stage.service.js`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Why does `config` connect `config` to `api.controller.js`, `user.service.js`, `webpush.service.js`, `getLabPublicConfig`, `ctf-demo.controller.js`, `code-workspace.service.js`, `proxmox.service.js`, `sandbox.service.js`, `createApp`, `telegram-bot.service.js`, `app.js`, `marketing.service.js`, `task.service.js`, `auth.controller.js`, `storage.service.js`, `ctf.service.js`, `chat.service.js`, `payment.service.js`, `config/index.js`, `upload.js`, `seed.js`, `tunnel.service.js`, `osint-explorer.service.js`, `settings.service.js`, `lab-agent.service.js`, `db/index.js`, `referral.service.js`, `conference.service.js`, `challenge-stage.service.js`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `addEditorMethods()` (e.g. with `onKeyDown()` and `onKeyUp()`) actually correct?**
  _`addEditorMethods()` has 4 INFERRED edges - model-reasoned connections that need verification._
- **What connects `__dirname`, `markerPath`, `repoRoot` to the rest of the system?**
  _407 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `codemirror.js` be split into smaller, more focused modules?**
  _Cohesion score 0.0397980974568045 - nodes in this community are weakly interconnected._
- **Should `javascript.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08878602987586787 - nodes in this community are weakly interconnected._