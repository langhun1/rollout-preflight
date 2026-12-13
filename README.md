# Rollout Preflight

Review what a Flagsmith release would change before approving it. Supply a small contract of synthetic users and expected flag states. The CLI evaluates the same contract against two Flagsmith environments and shows the exact user profiles that would block the release.

[Try the interactive checkout example](https://langhun1.github.io/rollout-preflight/) in your browser. Switch candidates and download the contract without installing anything.

[Download the offline HTML example](https://github.com/langhun1/rollout-preflight/releases/download/v0.2.0/rollout-preflight-demo.html) to run the same walkthrough without a connection. Open the saved HTML in a browser. Both JSON downloads are embedded. To reproduce the file, run `node build-offline.mjs <empty-directory>`.

## Flagsmith rollout pilot | USD 490

Launching a feature for trial accounts while keeping anonymous visitors and subscribers unchanged? We can turn that release rule into a repeatable CI check.

[Request a pilot quote](https://github.com/langhun1/rollout-preflight/issues/new?title=Pilot%20inquiry&body=CI%20provider%3A%20%0AApproximate%20flag%20count%3A%20%0ASynthetic%20rollout%20example%3A%20) with your CI provider, flag count and a fictional example. Issues are public. Keep credentials, company data and customer details private.

The proposed fixed price covers one repository, up to three flags, up to five synthetic profiles per flag, one CI configuration, a handoff guide and one revision. Acceptance includes a passing fixture, a deliberately incorrect rollout that blocks CI and a run inside your environment using your own secrets. You run the live check. We never need your keys. AI-assisted development. Scope, timing and payment require separate agreement before work begins.

## Try the CI check

Run on Node 22+ from the repository root. The tests run offline after installation.

```sh
npm ci
node --test gate.test.mjs
```

The SDK test detects an accidental anonymous rollout and verifies the corrected version. The other test uses a local mock API. To check real environments, configure the two keys described below in your trusted CI secret store, then run:

```sh
node gate.mjs example.json
```

Pass up to ten contract paths separated by spaces. Output uses one-based file and profile numbers to avoid printing traits and values. Exit 0 means all contracts are ready for review, 2 means at least one mismatch or identical keys, and 1 means a configuration or request failed. Use keys from two distinct environments. Different keys alone cannot prove the environments differ. Run only on trusted code and pin the checkout you review. This command does not approve or deploy a release.


## Try the review dashboard

```sh
npm ci
node review-server.mjs
```

Open http://127.0.0.1:4337. The built-in demo uses the official Flagsmith Node SDK to evaluate local environment snapshots. The first candidate accidentally turns on express checkout for anonymous visitors. Select **Trial customers only** and run preflight again. Enter a reviewer name to download the approval record for the corrected candidate. Demo approval records identify the scenario. For live review, start the server with environment keys and select **Live Flagsmith**. The dashboard listens on loopback and keeps the keys on the server.

## Run a check

Use Node.js 22 or later. Configure the baseline and candidate keys from Flagsmith's environment settings as `FLAGSMITH_BASELINE_KEY` and `FLAGSMITH_CANDIDATE_KEY`. Start with [example.json](example.json) and replace the flag and profiles with your release contract. For self-hosted Flagsmith, set `FLAGSMITH_API_URL` to the API root, for example `http://localhost:8000/api/v1/`.

```sh
node preflight.mjs scan example.json
```

An expectation of `"unchanged"` protects the profile's baseline enabled state and value. To approve a deliberate change, declare the exact candidate state as `{"enabled":true,"value":null}` or supply the expected remote config value. A missing flag blocks the release. Profiles without an identity use the environment defaults. Identity profiles are sent with transient traits to the Flagsmith Flags API. Use synthetic data.

## Record approval

After reviewing the output, use the printed digest and your reviewer name.

```sh
node preflight.mjs approve example.json <digest> "Release reviewer"
```

Approval evaluates both environments again. If any relevant result or contract field changed, the previous digest fails. The approval is a local record for the reviewer or release pipeline. It makes no change to Flagsmith.

For a read-only smoke test, use Flagsmith's [published Quick Start environment key](https://docs.flagsmith.com/getting-started/quick-start) for both environments. Approval requires separate keys.


## Check refresh failures with the Node SDK

Run `node --test refresh.test.mjs` after installing dependencies. This loopback test uses a synthetic server key and the pinned Node SDK in local evaluation mode. It makes four explicit refresh attempts with one SDK instance.

| Document endpoint | Refresh callback | Anonymous | Trial | Subscriber |
| --- | --- | --- | --- | --- |
| Trial only | OK | Off | On | Off |
| HTTP 503 | Error | Off | On | Off |
| Overbroad rollout | OK | On | On | Off |
| Trial only | OK | Off | On | Off |

The second row still matches the rollout plan because the client retains the earlier document. In a relay migration, check refresh success and a known change in the served document separately from flag decisions. If the relay itself serves an older document with HTTP 200, the client callback alone cannot detect that. The test covers the SDK boundary only. It does not run a relay or test SSE delivery.

## Optional support

If these examples helped your team, you can support maintenance with a voluntary USDC tip on **Base mainnet** to the project maintainer.

```text
0x9F861D442dDC3E9e85da7dA6920C13c406F7e2cF
```

[Check the recipient on BaseScan](https://basescan.org/address/0x9F861D442dDC3E9e85da7dA6920C13c406F7e2cF) and verify the asset against [Circle's USDC contract list](https://developers.circle.com/stablecoins/usdc-contract-addresses). Transfers are public. A tip is optional and does not purchase a pilot, support hours or a license. For implementation work, use the quote link above.
