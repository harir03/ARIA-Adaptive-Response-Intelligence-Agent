# 🛡️ ARIA — Adaptive Response & Intelligence Agent
### AI-Driven Early Warning System for Internal & Privileged User Fraud

> *Continuously monitors behavioural patterns of internal and privileged users across banking systems, detects anomalies in real time, and empowers fraud investigation teams with risk-scored, explainable alerts.*

---

## 🎯 Problem Statement

Internal fraud is the most damaging and least detected threat in banking. Unlike external attackers, privileged users already have legitimate system access — making rule-based detection ineffective. A relationship manager downloading 10,000 customer records, a treasury operator executing off-hours transfers, or an admin escalating their own privileges leaves no obvious signature in traditional logs.

**ARIA solves this by building a behavioural identity for every user — and alerting when that identity breaks.**

---

## 🧠 Core Design Principles

| Principle | Description |
|-----------|-------------|
| **Behavioural Baseline First** | Every user gets an AI-generated behavioural profile. Alerts fire on *deviation*, not just rule violation. |
| **Human-in-the-Loop Always** | ARIA suggests, analysts decide. No automated blocking — every flag requires human triage. |
| **Explainable Risk Scores** | Every alert includes *why* it fired — not just a number, but contextual reasoning the investigation team can act on. |
| **Continuous Learning** | Analyst approve/reject decisions feed back into the model, improving accuracy over time. |
| **Full Incident Lifecycle** | Detect → Correlate → Prioritise → Respond → Learn. |

---

## 🏛️ System Architecture

```
                    ┌──────────────────────────────────────────────────────┐
                    │                   ARIA SYSTEM                        │
                    │                                                      │
  Banking Systems ──┤  Monitoring Layer ──→ Detection Pipeline ──→ Risk    │
  (Core Banking,    │  (Gateway/Agent)       (Behavioural ML)     Scoring  │
   Treasury,        │                                              Engine  │
   Loan Origination,│                   ↓                            ↓    │
   Customer DB,     │           Alert Correlation            Triage Queue  │
   Admin Consoles)  │           (Incident Grouping)          (17)          │
                    │                   ↓                            ↓    │
                    │           Playbook Generation          Analyst       │
                    │           (Response Procedures)        Feedback      │
                    │                                            ↓        │
                    │                                   Self-Evolving      │
                    │                                   Agent              │
                    │                                        ↓             │
                    │                              ┌──────────────────┐   │
                    │                              │ Baselines│Rules  │   │
                    │                              │ Prompts │Weights │   │
                    │                              │ Thresholds│Model │   │
                    │                              └──────────────────┘   │
                    └──────────────────────────────────────────────────────┘

Infrastructure:   MongoDB  │  Redis  │  Ollama/Mistral  │  ChromaDB
```

---

## 🔍 What ARIA Monitors

ARIA intercepts and analyses all activity from internal and privileged banking system users across:

### Banking System Coverage
- **Core Banking System** — account modifications, transaction overrides, limit changes
- **Treasury Systems** — fund transfers, forex operations, off-hours activity
- **Loan Origination** — approval overrides, document manipulation, rate modifications
- **Customer Databases** — bulk exports, PII access patterns, profile modifications
- **Admin Consoles** — privilege escalation, role changes, audit log access or deletion

### Fraud Signals Detected
| Signal Type | Example |
|-------------|---------|
| **Unusual Transaction Patterns** | RM processing transactions outside their assigned portfolio |
| **Off-Hours Access** | Admin logging into core banking at 2 AM on a Sunday |
| **Bulk Data Downloads** | Customer service agent exporting 5,000 records in one session |
| **Unauthorised Account Modifications** | Teller modifying account limits without supervisor approval |
| **Privilege Escalation** | Read-only user attempting write operations on treasury module |
| **Impossible Travel** | Same user credential active in two cities simultaneously |
| **Dormant Account Activation** | Sudden high-value transfers through accounts inactive for 12+ months |
| **Circular Transactions** | Funds looping through multiple internal accounts rapidly |
| **Credential Sharing** | Login pattern inconsistencies suggesting shared credentials |
| **After-Hours Sensitive Operations** | Loan approvals or credit limit changes outside business hours |

---

## 🔬 Detection Pipeline (4-Stage Cascade)

Each user action passes through four detection layers. Each layer adds a confidence score. All scores feed into the Fidelity Ranking Engine.

```
User Action ──→ Stage 1: Signature Detection (fast, pattern-based rules)
             ──→ Stage 2: Anomaly Detection (ML statistical outliers via PyOD)
             ──→ Stage 3: UEBA Behavioural Analysis (deviation from user baseline)
             ──→ Stage 4: LLM Deep Analysis (Ollama/Mistral semantic reasoning)
             ──→ All scores → Fidelity Ranking Engine → Weighted Risk Score (0–100)
             ──→ Correlated into Incidents → Human Analyst Triage Queue
```

### Stage 1 — Signature Detection
Fast, deterministic pattern matching. Catches known fraud signatures instantly:
- Privilege escalation patterns
- Known malicious query signatures (SQLi against internal DBs)
- Regulatory threshold violations (transactions structured just below ₹10L reporting limit)
- Access to explicitly restricted modules

### Stage 2 — Anomaly Detection (ML)
Python microservice using PyOD ensemble:
- **Isolation Forest** — detects outliers in high-dimensional behavioural data
- **Local Outlier Factor** — density-based peer comparison (is this user behaving like their peers?)
- **ECOD** — non-parametric distribution analysis

Features extracted per event: session duration, transaction volume, access frequency, endpoint diversity, time-of-day pattern, data volume downloaded, error rate.

### Stage 3 — UEBA (User & Entity Behaviour Analytics)
The core intelligence layer. Builds and maintains a **behavioural baseline** for every user over 30 days, then scores deviations:

```
Baseline per user:
├── Typical login hours (mean, std deviation)
├── Typical geolocations / terminals
├── Average transactions per session
├── Typical modules accessed
├── Normal data export volumes
├── Peer group comparison (same role, same branch)
└── Velocity patterns (requests per minute)
```

Deviation score = weighted distance from baseline across all dimensions.

### Stage 4 — LLM Deep Analysis
Ollama/Mistral analyses the full session context semantically — not just individual events, but the *narrative* of what a user did in a session. Generates natural language explanation of why the session looks suspicious.

---

## 📊 Risk Scoring Engine

All four detection signals combine into a single **Fidelity Score (0–100)**:

```
Base Score:
  Signature:  0.15 weight
  Anomaly:    0.25 weight
  UEBA:       0.35 weight  ← highest weight (behavioural is most reliable)
  LLM:        0.25 weight

Context Multipliers:
  Treasury / high-value system access:  ×1.5
  After business hours:                 ×1.3
  Multiple detection layers triggered:  ×1.4
  Admin / privileged role:              ×1.3
  First-time access to module:          ×1.2
```

**Priority Tiers:**

| Score | Priority | Action |
|-------|----------|--------|
| 90–100 | 🔴 CRITICAL | Immediate investigation — potential active fraud |
| 70–89 | 🟠 HIGH | Next in triage queue |
| 40–69 | 🟡 MEDIUM | Review within 24 hours |
| 10–39 | 🟢 LOW | Background review |
| 0–9 | ⚪ INFO | Log only |

---

## 🖥️ Analyst Dashboard

Full Next.js 16 command centre for the fraud investigation team:

### Key Views

**Incident Overview (Home)**
- Live KPI cards: Active alerts, critical incidents, mean time to triage, false positive rate
- Real-time alert feed with severity indicators
- Traffic analysis charts showing anomaly spikes over time
- Attack distribution by fraud type and department

**Human Triage Interface**
The most critical screen. Two-panel layout:
- Left: Prioritised incident queue (sortable by risk score, department, time)
- Right: Full incident detail — user profile, behavioural baseline, deviation explanation, session replay timeline, LLM-generated narrative, recommended action
- Analyst actions: Confirm Fraud / False Positive / Escalate / Request More Info
- Batch operations for bulk triage

**User Behavioural Profiles**
- Per-user baseline visualisation
- Historical deviation trend
- Peer comparison (how does this user compare to their role group?)
- Full activity log with risk scores per session

**Learning Dashboard**
- What the AI has learned from analyst feedback
- Accuracy trends (true positive rate, false positive rate over time)
- Evolution history of detection rules

---

## 🔄 Feedback & Self-Evolution Loop

```
Analyst Decision (Confirm/Reject) ──→ Feedback stored in MongoDB
                                   ──→ Self-Evolving Agent:
                                         ├─ Refines UEBA baseline weights
                                         ├─ Generates new detection signatures
                                         ├─ Rewrites LLM analysis prompts
                                         ├─ Tunes fidelity score weights
                                         └─ Finetunes the Ollama model
                                   ──→ Changes validated against test dataset
                                   ──→ Deployed via Redis hot-reload
                                   ──→ Monitored for 1 hour
                                   ──→ Auto-rollback if false positive rate ↑ >10%
```

**The key paradigm shift:**
> Traditional systems: Compliance team writes rules → System applies rules
> ARIA: System learns from analyst decisions → System writes better rules → Human approves → System applies → System monitors → System improves

---

## ⚙️ Tech Stack

### Backend / Monitoring Layer
| Technology | Purpose |
|------------|---------|
| Node.js | Core monitoring agent and event processor |
| Mongoose | MongoDB ODM for event, alert, and incident persistence |
| Redis (ioredis) | Pub/sub for real-time alert streaming, config hot-reload |
| Pino | Structured JSON logging |

### Frontend / Analyst Dashboard
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16.1.4 | Full-stack React framework |
| React | 19.2.3 | UI library |
| Tailwind CSS | 4 | Styling |
| Recharts | 3.7.0 | KPI charts, anomaly trend graphs |
| Three.js + react-globe.gl | 0.172.0 | Geographic access pattern visualisation |
| React Flow | — | Attack chain / incident correlation graphs |
| Framer Motion | 12.29.0 | Animations |
| Auth0 | 4.15.0 | Analyst authentication |

### AI / ML Layer
| Technology | Purpose |
|------------|---------|
| Ollama + Mistral 7B | Local LLM — session analysis, playbook generation, prompt evolution |
| ChromaDB | Vector DB — incident similarity search, long-term pattern memory |
| PyOD | Anomaly detection ensemble (IForest, LOF, ECOD) |
| tsfresh | Time-series feature extraction for session behavioural data |
| scikit-learn | Baseline modelling, clustering, statistical deviation |
| LangChain + LangGraph | Alert correlation, multi-step reasoning, stateful agent graphs |

### Infrastructure
| Technology | Purpose |
|------------|---------|
| MongoDB 6.0 | Persistent storage — alerts, incidents, baselines, feedback, evolution history |
| Redis 7.0 | Real-time streaming, pub/sub config reload, session state, score caching |
| ChromaDB | Vector embeddings for incident memory |
| Docker Compose | 7-service containerised deployment |

---

## 🐳 Infrastructure (Docker Compose)

| Service | Container | Port | Purpose |
|---------|-----------|------|---------|
| aria-dashboard | aria-dashboard | 3000 | Next.js analyst dashboard |
| aria-gateway | aria-gateway | 8000–8100 | Monitoring agent / event processor |
| mongo | aria-mongo | 27017 | Persistent storage |
| redis | aria-redis | 6379 | Pub/sub, streaming, caching |
| aria-ai | aria-ai | 11434 | Ollama LLM (Mistral 7B) |
| chromadb | aria-chromadb | 8000 | Vector memory |
| aria-model-puller | — | — | Init container, auto-pulls Mistral |

---

## 📂 Feature Breakdown

### ✅ Core System (Built)
| # | Feature | Status |
|---|---------|--------|
| 01 | **Monitoring Agent** — Intercepts and logs all user activity across banking system APIs. Pattern-based detection for known fraud signatures. Three modes: Active (alert + flag), Audited (log only), Offline. | ✅ Working |
| 02 | **Analyst Dashboard** — Full command centre with KPI cards, live alert feed, anomaly charts, geographic access visualisation, incident tables. | ✅ Working |

### 🔜 Intelligence Layer (Architected)
| # | Feature | Description |
|---|---------|-------------|
| 05 | **Anomaly Detection** | PyOD ML service — statistical outlier detection across all user activity dimensions |
| 06 | **UEBA Engine** | Per-user behavioural baselines, peer comparison, deviation scoring |
| 07 | **Fidelity Ranking** | Weighted aggregation of all detection signals into a single risk score |
| 08 | **Alert Correlation** | Groups related alerts into incidents using LangGraph reasoning |
| 09 | **Playbook Generation** | LLM-generated investigation procedures per incident type |
| 17 | **Human Triage Interface** | Analyst approval queue with full incident context |

### 🔜 Self-Evolution Layer (Architected)
| # | Feature | Description |
|---|---------|-------------|
| 10 | **Self-Evolving Agent** | Autonomously generates new detection rules from analyst feedback |
| 11 | **Model Finetuning** | Customises Ollama/Mistral with confirmed fraud patterns |

---

## 🗄️ Data Models

### UserBaseline
```typescript
{
  userId: string,
  role: string,              // RM, Treasury Operator, Admin, etc.
  branch: string,
  department: string,
  loginHours: { mean: number, stdDev: number },
  avgTransactionsPerSession: number,
  typicalModules: string[],
  avgDataExportVolume: number,  // MB per session
  geolocations: string[],
  peerGroup: string,
  lastUpdated: Date,
  baselineConfidence: number    // improves over 30 days
}
```

### Alert
```typescript
{
  userId: string,
  sessionId: string,
  timestamp: Date,
  fraudType: FraudType,         // PRIVILEGE_ESCALATION | BULK_EXPORT | OFF_HOURS | etc.
  fidelityScore: number,        // 0–100
  detectionSources: string[],   // which stages fired
  deviationExplanation: string, // LLM-generated narrative
  baselineComparison: object,   // what normal looks like vs this session
  status: 'PENDING' | 'CONFIRMED' | 'FALSE_POSITIVE' | 'ESCALATED',
  analystId?: string,
  analystNotes?: string
}
```

### Incident
```typescript
{
  title: string,
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW',
  category: string,             // INSIDER_FRAUD | DATA_THEFT | PRIVILEGE_ABUSE | etc.
  alertIds: string[],
  affectedUserId: string,
  affectedSystems: string[],
  timeRange: { start: Date, end: Date },
  fidelityScore: number,
  suggestedPlaybook: string,
  evidencePackage: object       // for FIU reporting
}
```

---

## 🚀 Getting Started

### Prerequisites
- Docker and Docker Compose
- NVIDIA GPU (optional, for Ollama acceleration)
- Node.js 18+

### Quick Start
```bash
# Clone the repository
git clone https://github.com/harir03/aria.git
cd aria

# Start all services
docker-compose up -d

# Verify all 7 services are running
docker-compose ps

# Access the analyst dashboard
open http://localhost:3000
```

### Environment Variables
```env
MONGODB_URI=mongodb://mongo:27017/aria_db
REDIS_URI=redis://redis:6379
OLLAMA_HOST=http://aria-ai:11434
CHROMADB_HOST=http://chromadb:8000
AUTH0_SECRET=your_auth0_secret
AUTH0_BASE_URL=http://localhost:3000
AUTH0_ISSUER_BASE_URL=https://your-tenant.auth0.com
AUTH0_CLIENT_ID=your_client_id
AUTH0_CLIENT_SECRET=your_client_secret
```

---

## 🗺️ Roadmap

```
Phase 1 (Current) ──→ Monitoring agent + analyst dashboard working
Phase 2           ──→ UEBA baselines + anomaly detection (Python ML service)
Phase 3           ──→ Fidelity ranking + human triage interface
Phase 4           ──→ Alert correlation + playbook generation
Phase 5           ──→ Self-evolving detection + model finetuning
```

---

## 🏦 Compliance & Regulatory Alignment

ARIA's investigation workflows and evidence packages are designed with awareness of:
- **RBI Circular on Cyber Security Framework** (2016 + amendments)
- **SEBI Insider Trading Regulations** — activity monitoring requirements
- **PMLA (Prevention of Money Laundering Act)** — suspicious transaction reporting
- **FIU-IND Reporting** — evidence package generation for Financial Intelligence Unit

---

## 📁 Repository Structure

```
aria/
├── 01-reverse-proxy-gateway/     # Monitoring agent (Node.js)
├── 02-dashboard-ui/              # Analyst dashboard (Next.js 16)
├── 03-middleware-sdk-reference/  # Pattern library reference
├── 04-log-ingestion/             # Event normalisation pipeline
├── 05-anomaly-detection/         # Python ML service (PyOD)
├── 06-ueba-behavioural/          # User baseline engine
├── 07-fidelity-ranking/          # Risk score aggregation
├── 08-alert-correlation/         # Incident grouping (LangGraph)
├── 09-playbook-generation/       # LLM response procedures
├── 10-self-evolving-agent/       # Autonomous rule generation
├── 11-model-finetuning/          # Ollama customisation
├── 12-attack-chain-viz/          # React Flow incident graphs
├── 13-predictive-analysis/       # Next attack stage forecasting
├── 14-learning-dashboard/        # AI evolution visualisation
├── 15-vector-memory/             # ChromaDB integration
├── 16-nl-query/                  # Natural language incident search
├── 17-human-triage-interface/    # Analyst approval queue
└── infrastructure/               # Docker Compose (7 services)
```

---

## 👥 Team

Built for the AI-Driven Early Warning System for Internal & Privileged User Fraud hackathon challenge.

---

*ARIA — Because the most dangerous insider is the one you already trust.*
