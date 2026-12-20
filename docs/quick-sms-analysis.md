# Quick Suspicious SMS Analysis

## Overview

Quick Suspicious SMS Analysis is a streamlined feature specification for helping users assess potentially fraudulent or manipulative text messages without having to describe an entire incident from scratch.

It is designed around four predefined scenarios and a short free-text input.

## Predefined Scenarios

The interface provides four ready-to-use scenarios:

1. **Urgent Account Suspension:** A message claiming that an account will be suspended within two hours unless immediate action is taken.
2. **Postal Delivery Fee:** A message requesting an unexpected payment to release or deliver a postal parcel.
3. **Six-Digit Verification Code:** A message requesting a one-time verification or authentication code.
4. **Urgent Legal or Tax Notice:** A message using legal, financial, or tax-related warnings to pressure the recipient into immediate action.

These scenarios represent common social-engineering patterns. Selecting a scenario does not automatically establish that a message is fraudulent.

## User Interaction

The proposed workflow includes:

- Four predefined scenario buttons.
- A short free-text field where users can paste or describe a suspicious SMS.
- An **Analyze Now** button to submit the selected scenario or message for assessment.

## Analysis Method

The initial assessment uses static and heuristic analysis of the user-submitted text.

It may examine:

- Artificial urgency and threatening deadlines.
- Requests for payments or verification codes.
- Impersonation of organizations or authorities.
- Suspicious instructions and social-engineering patterns.
- Missing context and indicators requiring independent verification.

**Important limitation:** This initial assessment does not perform a live URL reputation scan, sender-identity verification, telecom-provider lookup, or device-level security scan.

A suspicious link may be examined separately through supported URL-analysis capabilities, but static text analysis must never be presented as live verification.

## Privacy & Sensitive Data Protection

Before submitting a message, users should redact:

- One-time passwords (OTPs) and six-digit verification codes.
- Account passwords and passcodes.
- Full payment-card numbers.
- CVVs, PINs, and recovery codes.
- Unnecessary personal or identifying information.

Mana Guard must never request users to provide an actual verification code or password.

## Expected Result

The feature should provide a concise, evidence-based initial assessment that distinguishes observed warning signs from assumptions and explains the safest next step.

Its purpose is to reduce cognitive effort, encourage independent verification, and help users pause before acting under pressure.

## Implementation Status

**Feature specification — implementation pending verification.**

The presence of this documentation does not imply that the complete four-scenario interface or its dedicated analysis workflow has already been implemented.
