# ADR 0012: Hide messaging and disable email for now

## Context
The user explicitly does not want email functionality and chose to hide message/question forms for now rather than build a private website inbox. Redis and the owner token remain relevant to reactions. This reverses the messaging portions of ADR 0008 and supersedes related historical setup/testing instructions.

## Decision
Remove the floating launcher from the shared layout, article question disclosures and their automatic opening on clarification votes, and the form on Contact. Keep external profile contact links, both reaction choices, verified projects and the protected owner summary. Remove current UI claims about inboxes or sending questions.

POST `/api/contact` unconditionally returns 410 with a no-store error before reading any body, loading credentials or contacting providers. Merely hiding controls would leave an active email endpoint reachable by old clients. Existing form components and the Resend dependency stay dormant for a later explicitly requested restoration; they are not rendered and the endpoint imports no email code. No new feature flag or email setup is required, and existing remote settings are untouched.

## Alternatives and consequences
A private on-site inbox would introduce personal-data persistence the user did not choose. A configuration toggle could accidentally reactivate messaging. Unconditionally disabling the endpoint makes the current scope explicit and reversible in source control. Re-enabling messaging needs a new requested change, with its own delivery/privacy tests. Historical mail-flow tests are replaced by a regression asserting no provider calls despite configured email credentials; integration asserts continued voting and absent forms on desktop/mobile.
