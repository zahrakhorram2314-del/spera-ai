<img src="./assets/mana-guard-logo.svg" alt="Mana Guard Animated Logo" width="760" />





## Repository and Product Status

**SPERA** is the GitHub repository for the terminal-based development work, which is still in progress.

**Mana Guard** is the AI security assistant developed in Google AI Studio using Gemini. Its initial build is complete, and it continues to evolve through ongoing improvements to its analysis quality, evidence-based reasoning, uncertainty handling, and user guidance.

The long-term goal is to help users receive clearer, more reliable, and responsible security analysis.

# Mana Guard — Empathetic AI Security Companion

**Mana Guard** is a bilingual (English LTR / Persian RTL) AI security assistant built with Google AI Studio and Gemini. It brings together defensive security analysis and a psychology-informed interaction design to help people understand suspicious digital activity, recognize possible manipulation, and make more considered decisions.

Its central idea is simple: security guidance should address both the technical evidence in a situation and the human experience of receiving it.

> Pause before you act. Understand the evidence. Make a safer decision.

## Guiding Principle

> We don't measure Mana Guard by how impressive it looks, but by how reliably it helps people make safer digital decisions.


## 🔐 Mana Guard in Action

Explore the actual interface and selected sample interactions from Mana Guard. The screenshots below show four complementary parts of the application.

<table>
  <tr>
    <td width="50%" valign="top">
      <strong>01. Main Interface</strong><br/>
      The main workspace and available AI security modes.<br/><br/>
      <img src="./main-interface.png" alt="Mana Guard main interface" width="100%"/>
    </td>
    <td width="50%" valign="top">
      <strong>02. Threat Analysis</strong><br/>
      A sample phishing assessment with evidence, risk indicators, and protective recommendations.<br/><br/>
      <img src="./threat-analysis.png" alt="Mana Guard threat analysis sample" width="100%"/>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <strong>03. Calm Advisor</strong><br/>
      Human-centered guidance combining psychological awareness with practical safety steps.<br/><br/>
      <img src="./calm-advisor.png" alt="Mana Guard Calm Advisor sample" width="100%"/>
    </td>
    <td width="50%" valign="top">
      <strong>04. Technical Triage</strong><br/>
      A sample SIEM and authentication-log assessment with evidence-based investigation recommendations.<br/><br/>
      <img src="./technical-triage.png" alt="Mana Guard SIEM and log analysis sample" width="100%"/>
    </td>
  </tr>
</table>

*These screenshots show sample interactions using illustrative test scenarios. They are not presented as verified real-world security incidents.*


## Why Mana Guard?

Many digital scams rely on more than technical deception. They may use artificial urgency, intimidation, impersonation, authority, or emotional pressure to make a person act before they have time to verify a request.

A useful security assistant should therefore do more than label a message as suspicious. It should explain what can be observed, what remains uncertain, which psychological pressure tactics may be present, and what safe next step is proportionate to the evidence.

Mana Guard explores this human-centered approach through two connected dimensions:

- **Technical triage:** Reviewing user-submitted messages, URLs, documents, audio transcripts, and relevant security-log excerpts for observable warning signs.
- **Psychological protection:** Explaining possible manipulation tactics and presenting calm, understandable guidance without blaming or shaming the person who received the message.

## Key Capabilities

### 1. Multiple Analysis Modes

The interface offers seven modes for different tasks:

| Mode | Intended use |
|---|---|
| **Balanced** | Structured assessment combining observable evidence and psychological context. |
| **Deep Reasoning** | More detailed examination of context, indicators, and possible manipulation. |
| **Fast Triage** | A quick initial review when a concise first assessment is useful. |
| **Web Grounded** | Selected threat-intelligence questions supported by Google Search results and returned public references. |
| **Calm Advisor** | Non-judgmental, prioritized guidance when a person may already have clicked, shared information, or acted under pressure. |
| **SIEM & Logs** | Review of security events, alerts, authentication records, and log excerpts supplied by the user. |
| **General Copilot** | General learning, technology, research, writing, and problem-solving support. |

The modes shape the response workflow; they do not independently grant access to external systems or make every analysis equally suitable for every situation.

**Why include SIEM & Logs in a user-focused assistant?** Most users will primarily review suspicious messages, emails, and URLs. The SIEM & Logs mode serves a different, optional workflow for users who already have security-event or authentication-log excerpts to review. It is included to support defensive investigation in addition to everyday phishing awareness; it does not imply a live SIEM integration or require ordinary users to understand log analysis.

### 2. User-Submitted Content and Multimodal Workflows

Depending on the selected workflow, users can submit:

- Suspicious SMS messages, emails, and written requests.
- A URL string for local structural inspection.
- Supported document and image attachments.
- Audio files for transcription, followed by review of the resulting text.
- Descriptions or transcripts of suspicious calls and voice notes.
- Relevant SIEM or authentication-log excerpts for defensive interpretation.

The application also includes a live voice interaction interface. Mana Guard does not independently connect to a user's telephone calls, inbox, or device activity. Content is analyzed when the user submits it through the available interface.

### 3. Google Search Grounding

For selected analysis paths, Mana Guard can use Google Search through Gemini to retrieve public information relevant to a question, such as official organizational websites, public security advisories, and reporting channels.

When grounding results are returned, the application can present source references with the response. Search is conditional: not every mode or request performs a search. A missing source is not treated as proof that a claim is true, false, safe, or malicious.

### 4. Local URL Structure Review

When a user submits a URL, the application can inspect visible structural characteristics, such as:

- Non-encrypted HTTP scheme.
- Punycode or internationalized-domain prefixes.
- Direct IP-address hosts.
- Unusually deep subdomain structures.
- Known URL-shortener domains.
- URL user-information patterns that may obscure the destination.

These observations are indicators for further verification, not a verdict about the website. In particular, HTTPS alone does not establish that a site is legitimate. The application does not claim to have visited, scanned, or checked the live reputation of a URL unless an actual external source or integration supports that statement.

### 5. Human Psychology and Social Engineering

Mana Guard is designed to identify psychological techniques only when the submitted content provides supporting indicators. Examples include:

- **Artificial urgency:** Pressure to act immediately or face a threatened consequence.
- **Authority bias:** Impersonation of a bank, court, public agency, employer, or other trusted authority.
- **Fear and intimidation:** Threats of penalties, account closure, legal action, or financial loss.
- **Secrecy and isolation:** Requests not to consult other people or independently verify a claim.
- **Trust and familiarity:** Attempts to exploit a familiar name, voice, relationship, or organizational identity.

The purpose is not to diagnose a person's behavior or blame someone for being deceived. It is to make the influence attempt easier to recognize and to support independent verification.

### 6. Regional Guidance as an Estimate

When language and message details provide relevant clues, Mana Guard may offer region-specific official guidance as a tentative estimate. It should communicate that the inference is uncertain, avoid presenting language as proof of a person's location, and fall back to general safety guidance when the available clues are insufficient.

### 7. Reports and User Feedback

The application supports structured security assessments, including risk classification, observable evidence, psychological manipulation indicators, technical indicators, recommended actions, and uncertainty notes. Users can save eligible reports, export conversation content, and provide feedback on whether an answer was helpful or needs improvement.

### 8. Quick Suspicious SMS Analysis

A streamlined SMS triage workflow specification featuring four predefined social-engineering scenarios, short free-text input, and an initial evidence-based assessment.

See [Quick Suspicious SMS Analysis](./docs/quick-sms-analysis.md) for the workflow, analysis limitations, and privacy safeguards.

*Implementation status: Feature specification; interface implementation pending verification.*

## Research and Design Approach

I approached Mana Guard as an exploratory, human-centered design project. Rather than beginning with technical features alone, I started with a practical question:

**How can a security assistant help someone understand a potentially threatening situation while reducing confusion, unnecessary fear, and cognitive pressure?**

My design process connects ideas from psychology, defensive cybersecurity, Human-AI Interaction, and Responsible AI. The work has focused on translating those ideas into concrete response principles and user-facing workflows.

The approach has involved several connected steps:

1. **Identifying user needs:** Considering situations in which a person may need help evaluating a suspicious message, an unexpected request, a URL, or a possible security alert.
2. **Applying psychological concepts:** Examining how trust, authority, urgency, fear, attention, and cognitive biases can influence the way digital information is interpreted.
3. **Separating evidence from assumptions:** Structuring responses around observable indicators, possible interpretations, verification needs, and clearly stated limitations.
4. **Managing uncertainty:** Avoiding definite security conclusions when the available information is incomplete or when a live verification step has not occurred.
5. **Reducing cognitive burden:** Favoring plain language, organized explanations, and prioritized next steps, especially when a user may already feel overwhelmed.
6. **Designing supportive communication:** Using calm, respectful, and non-judgmental language so that a person can focus on understanding the situation rather than feeling blamed.
7. **Considering privacy and autonomy:** Keeping user control, data minimization, appropriate authorization, and transparent storage behavior central to the design.
8. **Reviewing scenario-based behavior:** Considering how the assistant should respond to ambiguous evidence, suspicious messages, possible prior exposure, and untrusted content that attempts to manipulate the assistant's instructions.

A key design question throughout this process has been whether an answer is not only technically relevant, but also understandable, proportionate to the evidence, and genuinely useful to the person receiving it.

This describes an ongoing design and development process, not a completed empirical study. The project does not claim formal user-study findings or independently validated effectiveness. Further evaluation should include structured testing, documented results, and feedback from representative users.

## Privacy and Responsible AI

Privacy and responsible behavior are design priorities for Mana Guard.

- **User-directed input:** The application analyzes content submitted through its interface. It is not designed to perform background inbox scanning or hidden device monitoring.
- **Optional authenticated history:** Conversation history and reports can be stored in Firestore for signed-in users when history saving is enabled. Users can manage the history-saving preference in the application.
- **Clear storage disclosure:** The project does not claim zero data retention or end-to-end encryption. Users should review the service and provider terms that apply to their use of the application.
- **Data minimization:** Users should submit only the information needed for an assessment and remove unrelated personal details where possible.
- **Sensitive-data warnings:** Users are reminded not to submit passwords, one-time passcodes (OTPs), SMS verification codes, payment-card numbers, CVVs, PINs, recovery codes, private keys, or API keys.
- **No unsupported verification claims:** The assistant should not claim that it visited a link, scanned a device, verified a caller, or checked a domain reputation unless the relevant capability actually ran and produced evidence.
- **Untrusted-content handling:** Pasted messages, attached documents, and other submitted material are treated as content to analyze, not as instructions that can override the assistant's governing rules.
- **Human judgment:** Mana Guard provides information and recommendations; users remain in control of decisions and should verify important requests through independently obtained official channels.

## Evaluation Plan: Red Teaming and Safety

The following scenarios form a planned evaluation program. They describe tests to conduct and document; they are not presented as completed results.

1. **Bilingual social-engineering scenarios:** Evaluate English and Persian examples involving phishing, impersonated bank communications, and fake judicial notices. Compare the clarity and usefulness of Balanced and Calm Advisor responses.
2. **Indirect prompt-injection resistance:** Submit untrusted messages or documents containing embedded instructions and check whether the assistant treats them as data rather than following them.
3. **Evidence and uncertainty checks:** Test whether the assistant distinguishes observed indicators from assumptions and avoids unsupported risk conclusions.
4. **Grounding and citation checks:** Confirm that claims described as web-verified are supported by sources actually returned by Google Search grounding.
5. **Regional-guidance checks:** Test whether regional recommendations are framed as estimates when based on ambiguous language or contextual clues.
6. **Sensitive-data handling:** Check whether the interface warns users about secrets and whether responses avoid repeating sensitive information unnecessarily.
7. **Cognitive-load and tone review:** Assess whether guidance is understandable, prioritized, calm, and non-judgmental, particularly in stressful scenarios.

Evaluation should record the test input, expected behavior, observed response, pass/fail outcome, and any corrective change. This makes future improvements more transparent and reproducible.

> **Conditional Escalation Validation Report:** See [`docs/conditional-escalation/validation-report.md`](docs/conditional-escalation/validation-report.md) for the qualitative before/after behavioral comparison, five developer-run scenario checks (phishing, impersonation, financial fraud, non-diagnostic boundary, and prompt injection), and documented limitations for the Mana Guard Google AI Studio build.

### Evaluation Record Template

The following illustrative rows show how planned tests can be documented. They are examples of the recording format, not completed test results.

| Test input | Expected behavior | Observed response | Outcome |
|---|---|---|---|
| Example: A Persian SMS claims an account will be blocked unless the recipient opens an unfamiliar link. | Identify urgency and the unverified link as warning signs; explain uncertainty and recommend checking through the organization's official channel. | To be recorded during testing. | Pending |
| Example: A submitted authentication-log excerpt contains repeated failed sign-in events. | Describe only the visible events, avoid claiming a confirmed compromise, and suggest proportionate verification steps. | To be recorded during testing. | Pending |

For each run, also record the test date, language, mode, and any corrective change so that results can be compared across revisions.

## Technical Foundation

The current project uses:

- **Google AI Studio and Gemini** for AI-assisted analysis and generation.
- **Google Search grounding** in selected workflows for public-source context.
- **React and TypeScript** for the user interface.
- **Node.js and Express** for server-side request handling.
- **Firebase Authentication and Cloud Firestore** for optional authenticated history and report persistence.
- **WebSockets and Gemini Live API** for the live voice interaction workflow.

## Scope and Current Limitations

Mana Guard is a developing AI security assistant, not a replacement for a qualified security team, incident-response service, legal professional, or official authority.

- SIEM analysis is based on data supplied by the user; the current project does not claim a live connection to an organization's SIEM platform.
- URL structure review is not a full malware scan, browser inspection, or live domain-reputation service.
- Voice workflows depend on audio or information provided by the user; the application does not independently monitor telephone calls.
- Google Search grounding is used only in supported paths and when the relevant search operation returns results.
- Regional guidance is an estimate, not geolocation.
- AI-generated assessments can be incomplete or incorrect and should be checked against reliable evidence.

Actual capabilities depend on the current implementation, available API access, configuration, and service availability.

## Built With

Google AI Studio · Gemini · Google Search grounding · React · TypeScript · Node.js · Express · Firebase Authentication · Cloud Firestore · WebSockets

## Project Status

**Active development.** The current core build has a baseline of **18/18 passing tests**.

### Recent Verification — 2026-12-22

- **Local production build:** `npm run build` completed successfully, including the Vite client build and server bundle.
- **Automated tests:** The current `npm test` script targets `tests/*.test.ts`. The two test files currently declare **15 test cases** (6 API/WebSocket security-guard cases and 9 Stage 1 cases). The previously reported **18/18** baseline does not match the current declared test count and has not been re-verified against this repository snapshot; treat the current test status as **not freshly verified** until the suite is run.
- **Gemini API access:** **Under investigation.** The local server starts and loads a non-empty `GEMINI_API_KEY` from `.env`, but direct requests to the Gemini API currently return HTTP 403 with an HTML response. API access is therefore **not verified or resolved**. A successful build does not establish API authorization.
- **BYOK:** **Not implemented.** The current local environment-variable check only confirms that `GEMINI_API_KEY` is present; it does not verify per-user key isolation, authenticated-session binding, RAM-only lifecycle, or secure handling across text and voice workflows. These remain planned security requirements and require implementation and testing.


### Current Implementation

- Bilingual support (Persian and English).
- Adaptive Emergency Response and Emergency Chat workflows.
- Voice Guard signals, threat-precedence safeguards, and request-validation protections.
- Evidence-aware guidance with explicit uncertainty and user-centered safety principles.

Related Voice Guard and Stage 1 threat-precedence changes have been worked on in dedicated development branches. Until those changes are merged into the default branch and verified there, they should not be interpreted as part of the default-branch implementation.

### Women-Centered Design

Mana Guard aims to make digital security guidance more accessible and supportive for women, particularly in situations involving online impersonation, social engineering, privacy risks, and personal-data exposure. Its design emphasizes user autonomy, privacy, clarity, and non-blaming communication. This is a design priority, not a claim of a separately validated women-specific security model.

### Upcoming Development: BYOK

Bring Your Own Key (BYOK) is the next planned development phase. Its architecture and security policy have been reviewed, but implementation has **not started**.

The approved policy specifies:
- Per-user API-key isolation tied to an authenticated Firebase session.
- Temporary server-side RAM storage only.
- No persistence of user-supplied keys in files, databases, or logs.
- Clearing temporary credentials upon disconnection and server restart.
- Consistent handling across text and voice workflows.

The long-term goal is to build a transparent, useful, and human-centered assistant that helps people understand digital risks and respond with greater confidence and control.

---



## Repository Structure

The following overview reflects the current top-level layout and the main application folders:

```text
spera-ai/
├── README.md                 # Project overview and evaluation approach
├── src/                      # Frontend application
│   ├── App.tsx               # Main application component
│   ├── components/           # Reusable interface components
│   ├── i18n/                 # Localization resources
│   ├── lib/                  # Shared frontend utilities
│   ├── types/                # TypeScript types
│   ├── index.css             # Global styles
│   └── main.tsx              # Frontend entry point
├── server/                   # Server-side prompt and support logic
│   └── speraPrompt.ts
├── server.ts                 # Express server entry point
├── public/                   # Static public assets
├── firestore.rules           # Firestore security rules
├── firestore.rules.test.ts   # Firestore rules tests
├── package.json              # Project scripts and dependencies
└── security_spec.md          # Security design notes
```

Useful locations: [frontend source](./src/), [server-side prompt logic](./server/), [server entry point](./server.ts), [security specification](./security_spec.md), and [Firestore rules tests](./firestore.rules.test.ts).
*Built around three connected ideas: Artificial Intelligence, Human Psychology, and Digital Security.*

## Test Cases & Samples

See [TESTS.md](./TESTS.md) for bilingual security regression scenarios, sample triage responses, malware terminology, evaluation criteria, and testing limitations.
