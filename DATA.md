# Sources and example data

The [Apache 2.0 licence](LICENSE) covers the original software. Parliamentary and provincial material retains its own terms. This is an unofficial selection of facts. The House permits accurate, unofficial reproduction of proceedings subject to limits, including on commercial use for financial gain. See the [Speaker’s permission](https://apps.ourcommons.ca/en/important-notices). No endorsement by Parliament or the province is implied.

## Ontario electricity policy

The Ontario Ministry of Energy and Mines published [notice 026-1279](https://ero.ontario.ca/notice/026-1279) on the Environmental Registry of Ontario. Its proposed Class C framework would address the electricity costs of new and existing data centres above one megawatt. The notice describes a provincial proposal. It does not assign the unpaid balance in the exercise or establish what conditions a municipal council can impose.

Lakebridge, the developer’s letter, the line upgrade and the two council requests are fictional. The initial amounts are $12 million for construction, $6 million secured and $3 million conditional on opening. That leaves $6 million exposed before opening and $3 million uncovered if the payment arrives. Neither calculation identifies a payer. A group’s wording, objection and preferred condition express its own judgment.

## Canadian parliamentary records

| Publisher | Retained evidence |
| --- | --- |
| Parliament of Canada, LEGISinfo | C-39, *Building Canada Strong Act*, 45th Parliament, 1st session. The bill record gives 16 December 2026 for both Senate third reading and royal assent. [Bill history](https://www.parl.ca/legisinfo/en/bill/45-1/c-39) |
| House of Commons | Division 239 on 3 December 2026. The official totals were 169 yeas, 153 nays and six paired members. The fixture retains the totals and one named entry. [Division and complete roll](https://www.ourcommons.ca/Members/en/votes/45/1/239) |
| House of Commons | The retained entry links to the member’s public parliamentary profile. The vote records the member’s decision on this motion. [Member profile](https://www.ourcommons.ca/members/en/72029) |

The three records in `atlas.json` are selections for this example. The two stages of the bill review are reconstructed from one LEGISinfo export captured on 17 December 2026. The sample editorial brief and its proposed correction are demonstration material. [Official session export](https://www.parl.ca/legisinfo/en/bills/json?parlsession=45-1)

## Reproduce a receipt

`original/bills.json` contains one reserialized row with eight fields. Its receipt identifies those fields and distinguishes the checksum of the distributed 400-byte file from the recorded checksum of the complete upstream export. To check your copy, run `node --test public-data.test.mjs`. [Fixture receipt](original/receipt.json)

`mcp/run.json` records a real exchange between local programs using these fixtures. `mcp/costs.json` records a calculation using Lakebridge’s sample amounts. The browser replays these files. Its review decision has no effect on Parliament’s records or Ontario’s consultation. [MCP guide](mcp/README.md)
