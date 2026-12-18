# Ask how an MP voted, then propose a correction

On 3 December 2026 Dan Albas voted nay on Bill C-39 at third reading in the Commons. The House carried the motion, 169 to 153, with six members paired. The Senate passed the bill on 16 December. It received royal assent that day. This local example lets an outside MCP client check the sources and propose a correction to a fictional residents’ brief. [House division 239](https://www.ourcommons.ca/Members/en/votes/45/1/239) · [Dan Albas, House of Commons](https://www.ourcommons.ca/members/en/72029) · [C-39, Parliament of Canada](https://www.parl.ca/legisinfo/en/bill/45-1/c-39)

## Run locally

From the repository root, use Node.js 22.13 or later and npm. The install downloads the pinned dependencies. The proof, tests and reviewer run offline after installation. They require no language model or account.

```sh
cd mcp
npm ci --ignore-scripts
npm test
npm run demo
npm run costs
npm run review -- inspect run.json
```

`demo` starts an outside SDK client, the OpenGrotto server and a separate demonstration source process. All three communicate locally. It records seven tool-call completions in [run.json](run.json) and removes its temporary review database. Repeating the run produces the same facts and a new run timestamp. Both `demo` and `costs` regenerate the browser replay in `example.js`. Reload the browser after a run. All tools use the official TypeScript SDK’s v2.6.0 client and server packages over stdio. Node 22 may print an experimental SQLite notice on stderr. [Official TypeScript SDK](https://github.com/modelcontextprotocol/typescript-sdk) · [MCP server documentation](https://modelcontextprotocol.io/docs/develop/build-server)

### Follow a claim through both MCP directions

1. The outside client calls `search_records` and `get_record`. It retrieves C-39’s status and stage dates, the House count, Albas’s recorded choice and his riding. Each citation identifies an official URL, a field within the local record, its value and a digest.
2. The client calls `get_review_target` to read the exact wording and revision of the fictional brief. It submits its proposed edit and evidence pins with `propose_change`.
3. During that call OpenGrotto starts a second process, acting as an MCP client of `saved-legisinfo-source`. The `get_bill_receipt` tool returns a **derived fixture** and its manifest. Parliament does not operate this local server.
4. OpenGrotto checks the fixture, then compares six normalized fields against the reduced atlas. A match queues a proposal. It never publishes the suggested wording. A local operator decides whether to change the private draft.

### Review a proposal

```sh
npm run review -- inspect run.json
npm run review -- accept run.json "Checked the Senate reading and assent dates."
npm run review -- queue
```

To decline instead, use `npm run review -- reject run.json "The proposed wording needs more evidence."`. The local decisions are alternatives, and each requires a reason. The default `review.sqlite` persists across restarts. To work in a separate database, append its path after the reason. A local operator may also inspect, accept or reject an existing queued proposal by its `change-…` identifier. The MCP interface grants no tool permission to decide or publish.

`npm run review -- inspect run.json` always shows the proposal as it arrived, pending review. To see the decision saved in the default database, run `npm run review -- queue` and then `npm run review -- inspect` followed by the change ID. The demonstration stores reasons locally in plain text. Use a private directory and fictional examples.

Acceptance updates only the named private draft. Duplicate submissions are idempotent while pending. A finalized proposal cannot be reopened by resubmission, and a competing edit cannot overwrite a newer draft revision. On import the reviewer compares citation fields and proposal contents to the local fixture. Narrative tool steps in a supplied JSON file confer no authority.

### Ask the separate grid-cost question

`npm run costs` calls the read-only `check_grid_costs` tool through an outside SDK client and saves [costs.json](costs.json). It accepts three whole-dollar CAD inputs and uses the public calculation in [power-record.js](../power-record.js).

| Fictional $12M line | Covered | Uncovered |
| --- | ---: | ---: |
| $6M secured before opening | $6M | $6M |
| The additional $3M is paid | $9M | $3M |

The model identifies no payer for the shortfall. Ontario’s electricity proposal gives policy context. It contains none of the fictional amounts. The tool rejects free text, extra fields, negative amounts, fractional dollars and funding commitments above the total cost. [Ontario ERO 026-1279](https://ero.ontario.ca/notice/026-1279)

## What the public fixture contains

- [atlas.json](../atlas.json) includes three attributed records with selected fields for C-39, House division 239 and Dan Albas. The division has its complete official totals and **one** retained named entry. `vote-239 /roll/0` locates Albas in this local subset. The linked House division contains the full roll.
- [original/bills.json](../original/bills.json) is a **reserialized subset**, despite the directory name. It contains one bill with eight selected fields from a 211-row LEGISinfo export. The local array pointer is `/0`. The upstream capture’s original row pointer was `/102`.
- [original/receipt.json](../original/receipt.json) identifies the selected fields, how the fixture was made, and its actual byte length and SHA-256. A separate `upstream` object retains the full export’s recorded source URL, capture time, size, SHA-256 and row pointer. Full-export bytes are not shipped here. The verifier can recompute the derived fixture hash and compare the upstream reference to the local manifest. It cannot independently recompute the missing full export’s hash. [Upstream LEGISinfo export for 45-1](https://www.parl.ca/legisinfo/en/bills/json?parlsession=45-1)
- The earlier and later states of the example brief use one capture dated 17 December 2026. The change in the bill’s status occurred on 16 December. The example does not claim two independent historical captures.

The receipt’s `artifactSha256` covers exact fixture bytes, including the final newline. `recordSha256` covers the selected row’s canonical JSON. The citation digest covers its field value. Canonical JSON uses UTF-8, recursively sorted object keys, original array order and no trailing newline. A proposal ID covers its target, replacement and ordered evidence. These checks identify changes to the retained data. They do not authenticate a publisher, a contributor or a newly invented proposal.

## Connect your own stdio client

Use `node` as the host command and supply the absolute path to `mcp/server.mjs`. The independent source uses `mcp/source.mjs`. Both reserve stdout for the protocol. A host can pass a database path after `server.mjs` to choose its own private workspace.

| Tool | Example request | Returns |
| --- | --- | --- |
| `search_records` | `{"query":"C-39"}` | Matches from the three public records |
| `get_record` | `{"id":"vote-239","locators":["/fields/Yeas","/roll/0"]}` | Exact values, official source URLs and record-relative JSON Pointers |
| `get_review_target` | `{}` | Current revision and text of the fictional private brief |
| `propose_change` | `target`, `replacement`, `evidence` | Verified citations, external-source exchange and a pending proposal |
| `trace_claim` | `{"cost":12000000,"secured":6000000,"conditional":3000000,"mode":"firm","claim":"payer"}` | Five claims, their sources and dependencies, the focused claim, and the cost calculation. With optional `previous` assumptions, shows what needs review. |
| `check_grid_costs` | `{"cost":12000000,"secured":6000000,"conditional":3000000}` | Both funding outcomes and the model’s limits |
| `get_bill_receipt` on the separate source | `{"session":"45-1","number":"C-39"}` | Selected bill row, derived fixture hash and retained upstream reference |

The exact `propose_change` request from the real SDK client is recorded in the final step of [run.json](run.json).


### Trace a funding claim

The browser and the MCP tool both execute [knowledge.js](../knowledge.js), which uses the public record calculation. Select `notice`, `promise`, `gap`, `payer` or `position`. Each node identifies its source, its dependencies, its scope and a next step. The policy notice is public, the funding letter is fictional, and the proposed request represents no actual endorsement.

The optional `previous` argument takes the same three amounts and the previously selected mode. Switching from `firm` to `fulfilled` in the example reduces the modeled gap from CAD 6 million to CAD 3 million. The calculation, payer question and proposed request are flagged for review. The payer remains unknown. Increasing only the conditional amount while viewing the firm case changes the fictional letter and the alternative calculation. It leaves the selected gap and its associated request untouched.
