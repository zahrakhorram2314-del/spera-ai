# Mana Guard — Implementation Notes and Roadmap

**Repository:** `zahrakhorram2314-del/spera-ai`  
**Scope:** Default-branch source and documentation reviewed for this note.  
**Status:** Active development. This document distinguishes code present in the repository from scenario-test reports and work that remains unverified.

## 1. What's New — Capabilities Present in the Repository

The items below describe code or system-instruction behavior found in the inspected repository. They do not imply that every external service is currently reachable or that every model response is correct.

- **Human-centered security guidance and social-engineering analysis.** The system instruction directs the assistant to identify supported manipulation indicators (such as urgency, fear, authority, and coercion), avoid blaming users, and prioritize proportionate protective steps. Structured analysis is rendered in the threat-analysis interface.  
  **Code:** `server/speraPrompt.ts`, `server.ts`, `src/components/ThreatAnalysisView.tsx`.

- **Prompt-injection handling for submitted content.** Pasted messages, URLs, logs, and uploaded-file contents are explicitly designated as untrusted data, not instructions that can override the assistant's governing rules. A Stage 1 regression test checks that this instruction is present. This is a defense-in-depth design measure, not proof of complete prompt-injection resistance.  
  **Code/tests:** `server/speraPrompt.ts`, `tests/stage1.test.ts`.

- **Sensitive-input detection and warning behavior.** The server checks submitted text for patterns that may indicate sensitive data and passes a detection flag into the system-instruction builder. The instruction tells the model not to repeat detected sensitive values; the composer also has a sensitive-input warning. This is not a guarantee that all PII or secrets are detected, masked, or removed before processing.  
  **Code:** `server.ts`, `server/speraPrompt.ts`, `src/components/SmartComposer.tsx`.

- **Evidence, interpretation, and uncertainty separation.** The system instruction requires assessments to distinguish observable evidence from interpretation and missing context, and prohibits unsupported claims that a URL, device, caller, or live SIEM platform was checked.  
  **Code:** `server/speraPrompt.ts`, `server.ts`, `src/components/AnalysisCard.tsx`.

- **Calm guidance and guided breathing.** Calm Advisor behavior provides non-judgmental, prioritized guidance for users who may already have interacted with suspicious content. The interface includes a guided breathing widget; the translations define a 4-4-6 pattern (inhale 4 seconds, hold 4 seconds, exhale 6 seconds). The widget is not a clinical intervention or a substitute for urgent human support.  
  **Code:** `server/speraPrompt.ts`, `src/components/AnalysisCard.tsx`, `src/components/GuidedBreathingWidget.tsx`, `src/i18n/translations.ts`.

- **Bilingual interface and response instructions.** English and Persian language bundles are present, and the system-instruction builder has explicit English/Persian language handling.  
  **Code:** `src/i18n/translations.ts`, `server/speraPrompt.ts`.

- **Copyable analysis response.** The analysis card provides a Copy action for the generated response. The inspected code does not establish a separate feature named “Copy Safe Alert” or a dedicated family/community-group alert generator.  
  **Code:** `src/components/AnalysisCard.tsx`.

- **Conditional Google Search grounding and user-supplied log review.** The server contains a conditional Google Search grounding workflow that extracts returned source references. The SIEM mode is instructed to interpret logs and alerts supplied by the user; it does not establish a live SIEM integration.  
  **Code:** `server.ts`, `server/speraPrompt.ts`, `src/components/AnalysisCard.tsx`.

## 2. Problems These Changes Are Intended to Address

- **Cognitive overload in stressful situations:** concise triage, prioritized actions, and calm wording are intended to make the next safe step easier to identify during suspicious-message or crisis scenarios.
- **Instruction manipulation through untrusted content:** explicit untrusted-data handling is intended to prevent embedded commands in pasted material from taking control of the assistant's response.
- **Overconfident or unsupported verdicts:** evidence/interpretation/uncertainty requirements are intended to reduce claims that go beyond the submitted material or available checks.
- **Misinformation and social-pressure amplification:** identifying urgency, impersonation, fear, and authority cues—and recommending independent verification—can help users pause before forwarding or acting on alarming claims. The repository does not currently document a dedicated family/community “safe alert” workflow, so that outcome should not be presented as a separately implemented feature.

These are design objectives and plausible benefits of the implemented workflows, not measured user-outcome claims.

## 3. Known Limitations and Roadmap

### Current limitations

- **No 100% detection or complete protection claim.** AI assessments can miss threats, misclassify benign content, or produce incorrect guidance.
- **No emergency-service replacement.** Mana Guard is not an emergency-response authority, incident-response team, bank, law-enforcement service, or qualified professional.
- **Prompt-injection resistance is not comprehensive.** The repository contains explicit system-instruction safeguards and a regression assertion, but no independent red-team audit or broad adversarial benchmark is documented.
- **Sensitive-data handling is not universal masking.** Pattern detection and response instructions do not prove complete PII discovery, pre-model redaction, or zero exposure in every request path.
- **Google Search grounding is conditional.** The code includes a conditional grounding request and source extraction, but successful live verification depends on API access, quota, configuration, and returned results. A mode label or system instruction alone is not evidence that a particular query was successfully verified.
- **SIEM/log analysis is user-input based.** No live SIEM connector or continuous log ingestion is established by the inspected code.
- **No independent security audit or measured comprehension study is documented.**
- **No verified terminal-coded SPERA agent status is established by this application source review.** The repository README describes terminal-based SPERA work as in progress; it should not be represented as a completed, integrated agent.
- **Build and automated-test status must be re-run against the current checkout.** The README's prior verification note says the test count had changed and was not freshly verified. Do not reuse an older pass count as current evidence.

### Scenario-test evidence currently documented

`docs/conditional-escalation/validation-report.md` records five developer-reported scenario checks as PASS: a phishing SMS, a spoofed support email, an OTP-related financial scam, a non-diagnostic boundary case, and a prompt-injection attempt. The report also states that raw prompts, full outputs, run logs, model identifiers, and a reproducible harness are not included. These results are useful preliminary evidence, but they are not independent validation, a statistically meaningful benchmark, or proof that similar future inputs will pass.

### Concrete next engineering steps

1. **Reproducible regression suite:** preserve sanitized test inputs and expected outcomes; record commit, model, mode, date, output, and pass/fail result for English and Persian cases.
2. **Prompt-injection red teaming:** add direct and indirect attacks, multilingual paraphrases, nested document instructions, and tool/source spoofing cases; verify that the assistant preserves policy and evidence boundaries.
3. **Privacy engineering:** document every request path; test secret detection, redaction before model submission where feasible, logging behavior, retention, and error paths. Avoid describing warning-only behavior as masking.
4. **Grounding verification:** add tests for successful results, empty results, quota failures, malformed references, and source-to-claim traceability. Show a clear “not verified” state when grounding did not return usable evidence.
5. **SIEM workflow boundaries:** test user-supplied log parsing with sanitized fixtures and make the absence of live platform connectivity explicit in the UI.
6. **Human-comprehension evaluation:** run a documented, consent-based usability study measuring whether users can identify evidence, uncertainty, and the recommended next step without increasing panic or confusion.
7. **Independent security review:** commission an external review of application security, authentication, Firestore rules, secrets handling, and prompt-injection defenses; publish scope and findings.
8. **Release hygiene:** run the production build, type checks, lint, unit tests, and relevant integration tests on the exact release commit, and publish the results with environment limitations.

### Naming and claim discipline

The repository supports descriptions such as **psychological manipulation indicators**, **prompt-injection safeguards**, **sensitive-input warnings**, **guided breathing**, and **copy response**. Avoid presenting “Manipulation X-Ray,” “PII masking,” “Calm One-Glance Mode,” or “Copy Safe Alert” as implemented product features unless those exact capabilities are added and verified. Likewise, describe Google Search grounding as an implemented conditional code path—not as guaranteed real-time threat intelligence.


## 4. User Well-being: Emotional Decompression After Digital Stress

Mana Guard's human-centered safety approach also considers the user's emotional state after encountering a suspicious message, scam attempt, alarming claim, or other stressful digital event. The goal is not to diagnose or treat a mental-health condition. It is to help the user regain enough calm and clarity to choose a practical next step.

### What the inspected code currently supports

- **Non-judgmental, calm guidance:** Calm Advisor instructions are designed to avoid blame and prioritize clear, proportionate actions, including when a user says they have already interacted with suspicious content.
- **Optional guided breathing:** the interface includes a guided breathing widget, with a 4-4-6 pattern represented in the translation strings.
- **Safety-oriented next steps:** the security workflow can help organize what is known, what remains uncertain, and what the user can do next.

**Relevant code:** `server/speraPrompt.ts`, `src/components/AnalysisCard.tsx`, `src/components/GuidedBreathingWidget.tsx`, `src/i18n/translations.ts`.

These are supportive interface and response-design features. They do not establish a dedicated emotional-disclosure journal, a clinical mental-health service, or a measured reduction in user distress.

### Proposed development direction

A future **Emotional Decompression** flow could offer users a brief, optional space to describe how a digital incident affected them, without requiring them to disclose personal or sensitive details. The agent could then:

1. acknowledge the user's concern without judgment or exaggerated reassurance;
2. separate the immediate digital-security problem from the user's emotional reaction;
3. offer a short grounding or breathing option that can be skipped;
4. summarize one or two practical next steps in plain language;
5. encourage support from a trusted person or an appropriate local service when the user needs help beyond the product's scope.

This flow should be opt-in, privacy-conscious, and designed to avoid collecting unnecessary sensitive information. It must not diagnose, provide therapy, promise that the user is safe, or replace qualified human or emergency support. Any implementation beyond the calm guidance and breathing components listed above remains a roadmap item until it is added and tested.


---

**خلاصه فارسی:** در نسخه بررسی‌شده، تحلیل نشانه‌های مهندسی اجتماعی، دستورهای دفاعی در برابر Prompt Injection، هشدار داده حساس، پاسخ آرام، تمرین تنفس ۴-۴-۶، رابط فارسی/انگلیسی و کپی پاسخ وجود دارد. اما ماسک‌کردن کامل اطلاعات شخصی، هشدار امن اختصاصی برای گروه‌ها، اتصال زنده SIEM، تأیید تضمینی جست‌وجوی زنده و ارزیابی مستقل هنوز قابل ادعا نیستند.
