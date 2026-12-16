# Tool Service Example

Independent proof service for Erik's tool-service protocol. It is a framework-free Node 24.15 TypeScript service with no MCP transport and one deterministic non-product tool. `text_statistics` returns Unicode character and whitespace-delimited word counts for bounded text and has no Erik API grants.

The service publishes `/health` and `/.well-known/erik-tool-service.json`, registers and heartbeats against one environment-fixed Erik API, and accepts invocations at `/erik/tool-service/tools/<tool>`. The registration secret is used only for registration. Every invocation uses a separate short-lived credential that is atomically claimed before tool work.

## Provenance

This repository was generated from exact `tool-service-template` commit `f7b2f5dd3f07defeadfa24535e6fad0adc373bdd`.

Its shared packages are pinned to these exact reviewed commits:

1. `@helloerik-ai/tool-service-runtime`: `519efb0057bdc03b9ea5358482cf86f208c4fbbc`
2. `@helloerik-ai/tool-service-deployment`: `cc59deb1fa74f4a44ce541b68f97ae3de4aee2f5`

Review and update a full commit deliberately. Never substitute a branch, tag, local link, or floating version.

## Architecture

[`src/app.ts`](src/app.ts) owns the generic HTTP sequence: strict route/method/media type, abort-aware bounded streaming read, runtime argument parsing, atomic claim, exact reviewed-versus-claimed grant validation, tool dispatch, cancellation handling, and bounded safe serialization. It refuses to start unless manifest tools and handlers match exactly.

[`src/erik-api.ts`](src/erik-api.ts) is the only delegated Erik API client. Before a network call it requires the fixed API origin and checks the exact method and canonical path against both the selected reviewed manifest grants and the grants returned by claim. It refuses redirects, uses the invocation credential, propagates the combined inbound/deadline signal, cancels discarded response bodies, bounds JSON responses, and distinguishes a local or known refusal from an outcome-unknown failure after dispatch.

[`src/registration.ts`](src/registration.ts) retains readiness only after strict registration succeeds. `/health` is `503 starting` before that first success and then reports the generated Git commit plus Erik's accepted manifest revision and digest. A later heartbeat failure does not erase the last successful readiness evidence.

[`test/harness.ts`](test/harness.ts) is the reusable HTTP contract harness. The baseline tests cover malformed manifests, missing or mismatched invocation identity, expired deadlines including a stalled streamed body, oversized streamed requests and results, claim refusal before work, widened claim authority, undeclared API route refusal before network activity, discarded response cancellation, and safe errors.

## Local Development

Node 24.15.0 and pnpm 10.17.1 are required:

```sh
n exec 24.15.0 pnpm install --frozen-lockfile
n exec 24.15.0 pnpm verify
n exec 24.15.0 pnpm secret-scan
git diff --check
cp .env.example .env
```

Fill [`.env`](.env.example) locally without committing it, then run `n exec 24.15.0 pnpm dev`. The proof tool is deterministic, performs no I/O, and makes no Erik API call.

`pnpm build` delegates cleanup, clean-Git provenance, and retained exact manifest generation to the pinned deployment CLI. Local dirty builds report `development`. Dev and Production builds refuse dirty or missing Git provenance. The generated `dist/tool-service-manifest.json` is the exact manifest served by the compiled source and retained in artifacts.

## Invocation Rules

The service accepts only `POST` with exact `Content-Type: application/json`. Request bytes are capped before JSON parsing. The runtime validates singleton identity headers, credential shape, service/tool binding, and a deadline no more than 60 seconds away. The service then claims the invocation against its fixed Erik API before handler state or work.

Capability handlers receive authoritative claim context and `DelegatedErikApiClient`. They must validate capability-specific arguments even though Erik validates the accepted JSON Schema, propagate cancellation, and avoid returning secrets or unbounded private data. A generic exception is never exposed; because work may have started, it returns an `unknown` outcome.

## Environments and Deployment

The descriptors in [`environments/`](environments/) bind `serviceId` to the manifest and contain public identities and required setting names only. Local pairs with `http://127.0.0.1:3001`; Dev pairs only with `https://api-dev.helloerik.ai`; Production pairs only with `https://api.helloerik.ai`. Nonlocal runtime configuration also verifies the service's exact environment-qualified hostname. An unblocked nonlocal descriptor must carry the host owner's exact positive `expectedManifestRevision`; blocked descriptors omit it instead of inventing that evidence.

[`deploy/pod.yaml`](deploy/pod.yaml) defines a non-root Node 24.15 container, private `/run/tool-service/runtime.env`, `HOST=0.0.0.0`, loopback-only host publishing, and an immutable repository-built release mounted at `/app/current`.

The isolated Dev target is provisioned at [tool-service-example-dev.helloerik.ai](https://tool-service-example-dev.helloerik.ai). [`environments/dev.json`](environments/dev.json) binds guarded deployment to its exact runner, pod, target marker and operator-confirmed initial manifest revision. The registration secret remains private platform configuration and never belongs in this repository.

Deploy from a clean task branch after the matching api-dev registry identity and secret are installed:

```sh
n exec 24.15.0 pnpm validate:environment environments/dev.json --deployed
n exec 24.15.0 pnpm deploy:dev
```

Rollback selects an already installed full commit and uses the same guarded target, lock, digest, public evidence, and verified restoration path:

```sh
n exec 24.15.0 pnpm rollback:dev -- <full-commit-sha>
```

Production is deployed only after acceptance and merge. The clean service `main` must equal `origin/main`, and Velumi must build it through the service site's configured GitHub source and automatic deployment. Never upload an artifact, deploy a task branch, change live configuration from repository scripts, or use the Dev CLI for Production. Verify `/health` against the exact service commit and accepted manifest evidence, and verify the well-known manifest byte-for-byte against the retained build manifest.
