# OpenClaw Repo Analysis For Paperclip Adaptation

Date: 2026-03-14
Analyzed repository: `openclaw/openclaw`
Snapshot analyzed: commit `62afc4b5148591acb1333d5ca5888a62b930aad6` (`2026-03-14 16:36:20 +0100`)

## 1. Purpose Of This Report

Scopul acestui document este sa extraga principiile arhitecturale si operationale din OpenClaw care merita adaptate in noua directie Paperclip.

Important: OpenClaw si Paperclip nu au acelasi produs.

- OpenClaw este in primul rand un `personal AI assistant` local-first, centrat pe conversatii, sesiuni, canale si device-uri.
- Paperclip este un `control plane` pentru companii de agenti AI, centrat pe companii, org chart, task-uri, aprobari, costuri si guvernanta.

Deci intrebarea corecta nu este "cum copiem OpenClaw?", ci "ce discipline de runtime, rutare si extensibilitate din OpenClaw merita importate in Paperclip fara sa rupem identitatea Paperclip?"

## 2. Executive Summary

Concluzia scurta:

- OpenClaw are un nucleu foarte puternic de `control plane runtime`, chiar daca produsul de suprafata este chat-first.
- Cea mai valoroasa idee din OpenClaw pentru Paperclip este separarea clara dintre:
  - `control plane`: gateway, routing, sessions, auth, plugin loading, wakeups
  - `execution plane`: canale, noduri/device-uri, tool-uri, agent runtimes externe, ACP sessions
- OpenClaw are trei lucruri deosebit de utile pentru Paperclip:
  - rutare determinista catre agent si sesiune
  - un contract clar de workspace/identity pentru agent
  - extensibilitate manifest-first, unde descoperirea si validarea preced executia codului
- OpenClaw are si lucruri pe care Paperclip nu trebuie sa le importe ca atare:
  - modelul de incredere single-user / trusted operator
  - produsul chat-first ca suprafata primara
  - plugin-uri in-process cu aceeasi frontiera de trust ca procesul principal
  - sesiunea/conversatia ca obiect primar al produsului

Recomandarea mea: Paperclip ar trebui sa imprumute `runtime discipline`, nu `product metaphor`.

## 3. What OpenClaw Actually Is

Din README, Vision si documentatia de arhitectura reiese clar ca OpenClaw nu este o biblioteca mica si nici un simplu bridge pentru tool-uri. Este un sistem complet, local-first, cu:

- un `Gateway` WebSocket de lunga durata
- clienti de control plane: CLI, browser UI, macOS app
- node-uri/device-uri conectate la acelasi gateway
- multe canale de messaging
- sesiuni persistente pe agent
- extensii, skills, hooks si servicii de background
- suport pentru agenti externi prin ACP

La nivel de structura repo, snapshot-ul analizat arata un monorepo destul de mare:

- `src/`: aproximativ `4470` fisiere
- `docs/`: aproximativ `714` fisiere
- `ui/src/`: aproximativ `230` fisiere
- `apps/`: `android`, `ios`, `macos`, `shared`
- `extensions/`, `skills/`, `packages/`

Asta conteaza pentru Paperclip fiindca OpenClaw nu trebuie tratat ca un "adapter repo", ci ca un produs cu propriul control plane si propriul model operational.

## 4. Core Architectural Model

Modelul central este:

- un singur `Gateway` per host
- toate suprafetele de control se conecteaza la acelasi server WebSocket
- gateway-ul este sursa de adevar pentru sesiuni, presence, events, health si routing
- runtime-urile, canalele si node-urile sunt extensii ale acestui control plane

Din documentatia `Gateway architecture` si din implementarea WS rezulta cateva invariants foarte clare:

- primul frame trebuie sa fie `connect`
- exista challenge/handshake explicit
- request/response/event sunt tipate
- side-effect methods folosesc idempotency keys
- evenimentele nu sunt replayed; clientii trebuie sa refaca sync cand pierd contextul

Pentru Paperclip, asta sugereaza un principiu puternic:

> executia agentilor poate fi distribuita, dar controlul asupra identitatii, wakeup-urilor, run state-ului si event stream-ului trebuie sa ramana intr-un singur plan de control coerent

## 5. Startup And Sidecar Philosophy

Fisierul `src/gateway/server-startup.ts` este important pentru ca arata cum gandeste OpenClaw runtime-ul la boot:

- curata lock files vechi
- porneste browser control server
- porneste watcher-e si hook-uri interne
- porneste canalele
- porneste plugin services
- reconciliaza ACP session identities
- porneste memory backend
- poate declansa restart sentinel wake

Asta inseamna ca OpenClaw trateaza startup-ul ca pe o reconciliere operationala, nu doar ca pe "listen on port".

Pentru Paperclip, ideea reutilizabila este foarte buna:

- la startup, Paperclip ar trebui sa reconcilieze starea de executie, nu doar sa porneasca API-ul
- exemple:
  - heartbeat runs ramase in limbo
  - execution sessions externe inca active
  - agenti auto-pausati de budget
  - pending approvals
  - live subscriptions sau event cursors

## 6. Deterministic Routing And Session Ownership

Una dintre cele mai bune parti din OpenClaw este modelul de rutare.

Din `docs/channels/channel-routing.md`, `docs/concepts/session.md` si `src/routing/resolve-route.ts`:

- fiecare mesaj inbound este mapat determinist la exact un `agentId`
- alegerea agentului se face pe baza de binding-uri specifice, in ordinea:
  - peer
  - parent peer
  - guild + roles
  - guild
  - team
  - account
  - channel
  - fallback default
- dupa alegerea agentului, se construieste un `sessionKey` canonic
- `sessionKey` este cheia pentru persistenta si concurenta

Foarte important:

- modelul nu alege canalul de raspuns
- modelul nu alege agentul tinta
- modelul nu alege cheia de sesiune

Toate acestea sunt decise de host/control plane.

Pentru Paperclip, analogia este directa:

- agentul nu trebuie sa decida singur "ce issue ia" sau "unde raporteaza"
- Paperclip trebuie sa decida determinist:
  - ce companie detine run-ul
  - ce agent Paperclip detine executia
  - ce task/issue este contextul primar
  - ce external session id corespunde acelui run
  - unde se posteaza rezultatul si sub ce actor identity

Aceasta disciplina reduce foarte mult haosul orchestration-ului.

## 7. Sessions As Operational Primitive

OpenClaw este profund `session-centric`.

Sesiunile au:

- `sessionKey` logic
- `sessionId` persistent
- transcript JSONL
- metadata de routing
- politici de reset/pruning/maintenance
- optiuni de queue mode, followup, steering si model override

`Gateway is the source of truth` este una dintre cele mai importante idei din documentatia lor: clientii nu citesc starea local, ci intreaba gateway-ul.

Ce merita importat in Paperclip:

- conceptul de `external execution session` ca obiect explicit
- maparea dintre `Paperclip issue/run` si `external session`
- ownership clar pe sesiune/run, nu doar pe proces
- lifecycle explicit:
  - created
  - attached
  - resumed
  - cancelled
  - expired

Ce nu merita importat ca atare:

- transcriptul de sesiune ca sistem primar de adevar pentru munca

In Paperclip, sistemul primar de adevar trebuie sa ramana task/comment/activity/cost model-ul intern, nu transcriptul brut al agentului.

## 8. Heartbeat Versus Cron Is An Excellent Design Split

OpenClaw separa foarte clar doua clase de executie:

- `heartbeat`: awareness periodica in sesiunea principala
- `cron`: job-uri precise, adesea in sesiuni izolate

Aceasta distinctie este foarte buna si pentru Paperclip.

Transpus in Paperclip:

- `heartbeat` ar trebui sa insemne:
  - wakeup periodic al agentului pentru revizuire, triere, follow-up, replanning
  - acces la contextul "principal" al agentului
  - cost mai mic prin batching de verificari
- `scheduled job` / `cron` ar trebui sa insemne:
  - executie precisa
  - run izolat sau scop limitat
  - posibil model/config override
  - potrivit pentru rapoarte, sweep-uri, sincronizari, verificari programate

Paperclip deja gandeste heartbeat-driven orchestration la nivel de spec. OpenClaw valideaza ca separatia asta este practica si puternica operational.

## 9. Workspace Contract And Agent Identity Files

Un element extrem de interesant pentru adaptarea Paperclip este contractul de workspace:

- `AGENTS.md`
- `SOUL.md`
- `USER.md`
- `IDENTITY.md`
- `TOOLS.md`
- `HEARTBEAT.md`
- `BOOTSTRAP.md`
- fisiere de memorie zilnica

OpenClaw trateaza aceste fisiere ca:

- memorie operationala
- contract de identitate
- mecanism de continuitate intre sesiuni
- bootstrapping de agent

Aceasta idee se potriveste foarte bine cu ce spune deja Paperclip in `PRODUCT.md` despre faptul ca adapterul defineste identitatea si comportamentul agentului.

Ce as importa in Paperclip:

- un `adapter workspace contract` explicit pentru agentii care ruleaza in stil OpenClaw / Codex / Claude Code
- bootstrap files standardizate per agent
- identity/policy instructions controlate de adapter, nu hardcodate in Paperclip
- distinctie clara intre:
  - fisiere de identitate/comportament
  - fisiere de memorie operationala
  - fisiere de task dispatch

Ce as evita:

- sa lasam aceste fisiere sa devina substitut pentru modelele Paperclip de companie, task-uri, aprobari si costuri

Cu alte cuvinte: workspace files trebuie sa descrie agentul, nu sa inlocuiasca control plane-ul.

## 10. Manifest-First Extensibility

Sistemul de plugin-uri OpenClaw este una dintre cele mai mature idei din repo.

Arhitectura lor este:

1. manifest + discovery
2. enablement + validation
3. runtime loading
4. surface consumption

Avantajul major este ca pot:

- descoperi plugin-ul
- valida config-ul
- afisa hints in UI
- decide daca plugin-ul e allowed/blocked/selected

fara sa execute codul plugin-ului in faza de discovery.

In `docs/tools/plugin.md`, `src/plugins/loader.ts` si `src/plugins/registry.ts`, plugin-ul poate inregistra:

- tools
- gateway RPC methods
- HTTP routes
- CLI commands
- services
- context engines
- hooks
- skills

Pentru Paperclip, asta este aproape sigur modelul corect pentru:

- adaptere de agent
- runtime providers
- eventual integrari de tool-uri / channels / execution environments

Recomandare concreta pentru Paperclip:

- pastrati `manifest-first adapter discovery`
- validati config/schema inainte de a porni adapterul
- construiti un registry central cu capabilitati declarate
- decideti enablement-ul in control plane

Dar nu copiati si frontiera lor de trust:

- in OpenClaw, plugin-urile ruleaza in-process si sunt tratate ca trusted code
- pentru Paperclip, mai ales intr-un context multi-company si governance-aware, ar fi mai sigur sa proiectati separare mai stricta sau macar profile de risc explicite

## 11. ACP And External Harness Sessions

Zona ACP este una dintre cele mai relevante pentru Paperclip.

OpenClaw poate porni sesiuni pentru harness-uri externe precum:

- Codex
- Claude Code
- Gemini CLI
- alte runtime-uri ACP

Observatii importante:

- ACP este tratat ca runtime separat, nu ca feature bagat direct in fluxul principal
- exista `runtime: "acp"`
- exista `resumeSessionId`
- exista `sessionKey` explicit pentru sesiunea ACP
- exista sesiuni persistente bound la thread sau channel/topic

Ce merita importat in Paperclip:

- conceptul de `runtime class` separat de agent identity
- sesiuni externe persistente care pot fi reluate
- mapping explicit intre Paperclip run si external harness session
- posibilitatea de a comuta intre:
  - one-shot run
  - persistent session

Ce NU as importa direct:

- thread/topic as primary unit of work

In Paperclip, unitatea primara trebuie sa ramana issue/task/run, nu thread-ul de chat.

## 12. Multi-Agent Model: Useful But Product-Different

OpenClaw suporta mai multi agenti in acelasi gateway, fiecare cu:

- workspace separat
- agentDir separat
- auth profiles separate
- sessions separate
- bindings de routing proprii

Asta seamana partial cu Paperclip, dar cu o diferenta majora:

- in OpenClaw, multi-agent inseamna mai multe "brains" intr-un sistem de asistenta
- in Paperclip, multi-agent inseamna organigrama de companie, responsabilitati, raportare, task ownership si budget governance

Ce merita preluat:

- izolarea clara per agent pentru runtime state
- config per agent
- tool/runtime policy per agent
- bindings/config overrides per agent

Ce trebuie schimbat complet in Paperclip:

- relatia dintre agenti trebuie sa fie company-scoped si org-scoped
- Paperclip are nevoie de chain of command, approvals, costs si activity log
- Paperclip nu poate opera pe modelul "un gateway pentru un user trusted cu mai multi agenti personali"

## 13. Security Model: Strong Locally, Wrong As-Is For Paperclip

OpenClaw are o gandire de securitate destul de serioasa:

- pairing pentru device-uri
- challenge nonce la connect
- token/password/Tailscale modes
- allowlists si DM policies
- exec approvals
- explicit threat model

Dar modelul lor de trust este explicit `one user / trusted operator`.

Ei spun deschis:

- gateway-ul nu este o frontiera multi-tenant adversarial
- operatorii autentificati sunt tratati ca trusted operators
- plugin-urile sunt trusted code

Pentru Paperclip, asta nu este suficient.

Paperclip are nevoie de:

- company scoping real
- board vs agent actor separation
- API keys care nu traverseaza companii
- approval gates ca primitive centrale
- activity logs pentru mutatii

Totusi, cateva idei merita importate aproape direct:

- challenge/response la sesiuni interactive
- remote exposure modes explicite
- pairing sau approval pentru device/client nou
- idempotency keys pe metode mutatoare
- politici diferite pentru local-trusted versus remote/authenticated operation

## 14. Web Control UI: Good Operational Pattern, Not The Core Product Pattern

Control UI-ul OpenClaw este util operational pentru:

- chat
- sesiuni
- cron jobs
- skills
- nodes
- approvals pentru exec
- config editing
- logs

Tehnic, modelul este bun:

- UI servit de gateway
- comunicare directa cu gateway-ul pe acelasi port
- live event stream
- config edits cu hash guard

Pentru Paperclip, ce merita importat:

- live updates pushed din server
- operational dashboard alimentat din event stream
- configurare si introspectie centrala

Ce nu merita importat ca mental model:

- faptul ca chat-ul este suprafata primara a produsului

Paperclip trebuie sa ramana board/task/approval-first, chiar daca adauga eventual un layer conversational atasat muncii.

## 15. What Paperclip Should Explicitly Borrow

### 15.1 Control plane / execution plane split

Paperclip ar trebui sa pastreze foarte clar:

- Paperclip decide cine ruleaza, cand, pe ce task, cu ce buget, cu ce aprobari
- runtime-ul extern executa
- runtime-ul nu devine sursa de adevar pentru orchestration

### 15.2 Deterministic run routing

Paperclip ar trebui sa aiba identificatori expliciti pentru:

- `company_id`
- `agent_id`
- `issue_id`
- `execution_run_id`
- `external_session_ref`
- eventual `wake_reason`

### 15.3 Adapter workspace contract

Pentru adapterele de tip coding/runtime, introducerea unui contract in stil:

- `AGENTS.md`
- `SOUL.md`
- `HEARTBEAT.md`
- `TOOLS.md`

ar face Paperclip mai coerent si mai portabil intre runtime-uri.

### 15.4 Manifest-first adapter registry

Adaptorii si runtime integrations ar trebui:

- descoperiti
- validati
- clasificati
- apoi activati

nu executati direct din config arbitrar.

### 15.5 Heartbeat vs precise scheduled jobs

Paperclip trebuie sa separe clar:

- review/replanning periodic
- job-uri precise, izolate, programate

### 15.6 Live operational event stream

UI-ul Paperclip ar beneficia mult din:

- evenimente live company-scoped
- run state updates
- cost updates
- approval updates
- agent presence/health snapshots

## 16. What Paperclip Should Explicitly Not Borrow

### 16.1 Chat-first product identity

Paperclip nu trebuie sa devina "OpenClaw for companies".
Trebuie sa ramana control plane pentru munca si guvernanta.

### 16.2 Single trusted operator model

Chiar daca V1 este single-board operator, Paperclip este structural multi-company si trebuie sa ramana mult mai strict pe boundaries decat OpenClaw.

### 16.3 Session transcript as primary work ledger

Paperclip trebuie sa pastreze ledger-ul principal in:

- issues
- comments
- approvals
- activity
- cost events
- documents/artifacts

nu in transcriptul runtime-ului.

### 16.4 In-process plugin trust as default

OpenClaw isi permite asta pentru modelul lor personal-assistant.
Paperclip ar trebui sa fie mai explicit si mai conservator pe trust boundaries pentru extensii.

### 16.5 Channel/thread identity as core domain model

In OpenClaw, thread-ul poate deveni container operational.
In Paperclip, containerul operational trebuie sa fie issue/task/run.

## 17. Recommended Paperclip Adaptation Path

Ordinea sanatoasa mi se pare aceasta:

1. Introdu un `OpenClaw adapter/runtime model`, nu o copiere a produsului OpenClaw.
2. Adauga in Paperclip concepte explicite pentru:
   - `external_session_ref`
   - `execution_mode` (`oneshot`, `persistent`)
   - `wake_mode` (`manual`, `assignment`, `heartbeat`, `schedule`)
3. Defineste un `workspace contract` pentru adapterele care opereaza cu fisiere de identitate/memorie.
4. Construieste un registry de adaptere manifest-first, cu capabilitati si config schema validate inainte de boot.
5. Adauga live events si stare operationala coerenta in UI.
6. Pastreaza neschimbate invariants Paperclip:
   - company scoping
   - single-assignee task model
   - atomic checkout
   - approvals
   - budget hard-stop
   - activity logging

## 18. Bottom Line

OpenClaw este o referinta foarte buna pentru:

- runtime orchestration
- deterministic routing
- session identity
- workspace-driven agent identity
- manifest-first extensibility
- local-first operational tooling

OpenClaw nu este o referinta buna de copiat integral pentru:

- produsul Paperclip
- modelul de securitate Paperclip
- modelul de date Paperclip
- unitatea primara de lucru din Paperclip

Pe scurt:

> Paperclip ar trebui sa imprumute din OpenClaw felul in care se ruleaza agentii, nu felul in care este definit produsul.

## 19. Sources Inspected

Repository snapshot:

- [README.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/README.md)
- [VISION.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/VISION.md)
- [SECURITY.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/SECURITY.md)
- [package.json](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/package.json)

Architecture and product docs:

- [docs/concepts/architecture.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/concepts/architecture.md)
- [docs/concepts/session.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/concepts/session.md)
- [docs/concepts/agent.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/concepts/agent.md)
- [docs/concepts/agent-workspace.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/concepts/agent-workspace.md)
- [docs/concepts/multi-agent.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/concepts/multi-agent.md)
- [docs/channels/channel-routing.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/channels/channel-routing.md)
- [docs/automation/cron-vs-heartbeat.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/automation/cron-vs-heartbeat.md)
- [docs/tools/plugin.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/tools/plugin.md)
- [docs/tools/acp-agents.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/tools/acp-agents.md)
- [docs/tools/subagents.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/tools/subagents.md)
- [docs/web/control-ui.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/web/control-ui.md)
- [docs/web/dashboard.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/web/dashboard.md)
- [docs/start/wizard.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/start/wizard.md)
- [docs/start/bootstrapping.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/start/bootstrapping.md)

Workspace templates:

- [docs/reference/templates/AGENTS.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/reference/templates/AGENTS.md)
- [docs/reference/templates/SOUL.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/reference/templates/SOUL.md)
- [docs/reference/templates/HEARTBEAT.md](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/docs/reference/templates/HEARTBEAT.md)

Implementation files:

- [src/gateway/server-startup.ts](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/src/gateway/server-startup.ts)
- [src/gateway/server/ws-connection.ts](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/src/gateway/server/ws-connection.ts)
- [src/routing/resolve-route.ts](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/src/routing/resolve-route.ts)
- [src/plugins/loader.ts](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/src/plugins/loader.ts)
- [src/plugins/registry.ts](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/src/plugins/registry.ts)
- [src/agents/acp-spawn.ts](https://github.com/openclaw/openclaw/blob/62afc4b5148591acb1333d5ca5888a62b930aad6/src/agents/acp-spawn.ts)
