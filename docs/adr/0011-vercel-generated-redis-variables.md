# ADR 0011: Accept Vercel-generated Redis REST variable names

## Context
The user's integration screenshot shows `KV_REST_API_URL` and `KV_REST_API_TOKEN`, plus TCP URLs and a read-only REST token. The initial implementation accepted only `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`, which would require unnecessary duplication of integration-managed secrets. No secret values were viewed.

## Decision
Accept either complete REST pair. The explicitly configured UPSTASH pair takes precedence if either of its values is nonempty; otherwise use the integration's KV REST pair. Never mix a URL from one pair with a token from the other. Partial configuration fails closed, including messaging rate limits. Share this selection between REST requests and rate-limit HMAC/availability checks. TCP URLs and read-only tokens are not used.

## Alternatives and consequences
Duplicating or renaming integration-managed secrets adds setup effort and can drift during rotation. Independent per-value fallbacks could combine different databases' credentials. The selected approach preserves existing configuration and supports the observed Vercel setup directly. Both names remain server-only. Tests cover native KV requests/shared limits, explicit-pair precedence and incomplete-pair failure. No provider API or Lua behaviour changes.
