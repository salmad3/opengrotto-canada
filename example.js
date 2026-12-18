window.EXAMPLE={
  "run": {
    "schema": "opengrotto.mcp-run.v1",
    "recordedAt": "2026-12-18T00:19:34.216Z",
    "transport": "stdio",
    "sdk": {
      "server": "@modelcontextprotocol/server@2.6.0",
      "client": "@modelcontextprotocol/client@2.6.0"
    },
    "steps": [
      {
        "direction": "inbound",
        "client": "outside-research-client",
        "server": "opengrotto-canada",
        "tool": "search_records",
        "arguments": {
          "query": "C-39"
        },
        "result": {
          "query": "C-39",
          "snapshot": "2026-12-17",
          "hits": [
            {
              "id": "bill-C-39",
              "title": "C-39 · Building Canada Strong Act",
              "kind": "Bill",
              "source": "Parliament of Canada",
              "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-39"
            },
            {
              "id": "vote-239",
              "title": "Vote 239 · 3rd reading and adoption of Bill C-39, An Act respecting certain measures to strengthen the economy",
              "kind": "House vote",
              "source": "House of Commons",
              "url": "https://www.ourcommons.ca/Members/en/votes/45/1/239"
            }
          ]
        }
      },
      {
        "direction": "inbound",
        "client": "outside-research-client",
        "server": "opengrotto-canada",
        "tool": "get_record",
        "arguments": {
          "id": "bill-C-39",
          "locators": [
            "/fields/Status",
            "/times/5",
            "/times/6"
          ]
        },
        "result": {
          "snapshot": "2026-12-17",
          "citations": [
            {
              "id": "bill-C-39",
              "title": "C-39 · Building Canada Strong Act",
              "kind": "Bill",
              "source": "Parliament of Canada",
              "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-39",
              "locator": "/fields/Status",
              "value": "Royal assent received",
              "sha256": "fd875a594ecda89f2af988646ce8af949b46b6642be24949539ee3eadc78d0b6"
            },
            {
              "id": "bill-C-39",
              "title": "C-39 · Building Canada Strong Act",
              "kind": "Bill",
              "source": "Parliament of Canada",
              "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-39",
              "locator": "/times/5",
              "value": [
                "Senate Third Reading",
                "2026-12-16"
              ],
              "sha256": "ed7856d3b38febb06a838ddbe13d6709757cab3ea1842a5fb0935d8ee022b608"
            },
            {
              "id": "bill-C-39",
              "title": "C-39 · Building Canada Strong Act",
              "kind": "Bill",
              "source": "Parliament of Canada",
              "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-39",
              "locator": "/times/6",
              "value": [
                "Royal Assent",
                "2026-12-16"
              ],
              "sha256": "5473c15d2b70c50b112b2195b26ca7dc85f14ac95dc2d95066534cf509e93b97"
            }
          ]
        }
      },
      {
        "direction": "inbound",
        "client": "outside-research-client",
        "server": "opengrotto-canada",
        "tool": "get_record",
        "arguments": {
          "id": "vote-239",
          "locators": [
            "/fields/Yeas",
            "/fields/Nays",
            "/roll/0"
          ]
        },
        "result": {
          "snapshot": "2026-12-17",
          "citations": [
            {
              "id": "vote-239",
              "title": "Vote 239 · 3rd reading and adoption of Bill C-39, An Act respecting certain measures to strengthen the economy",
              "kind": "House vote",
              "source": "House of Commons",
              "url": "https://www.ourcommons.ca/Members/en/votes/45/1/239",
              "locator": "/fields/Yeas",
              "value": 169,
              "sha256": "f57e5cb1f4532c008183057ecc94283801fcb5afe2d1c190e3dfd38c4da08042"
            },
            {
              "id": "vote-239",
              "title": "Vote 239 · 3rd reading and adoption of Bill C-39, An Act respecting certain measures to strengthen the economy",
              "kind": "House vote",
              "source": "House of Commons",
              "url": "https://www.ourcommons.ca/Members/en/votes/45/1/239",
              "locator": "/fields/Nays",
              "value": 153,
              "sha256": "620c9c332101a5bae955c66ae72268fbcd3972766179522c8deede6a249addb7"
            },
            {
              "id": "vote-239",
              "title": "Vote 239 · 3rd reading and adoption of Bill C-39, An Act respecting certain measures to strengthen the economy",
              "kind": "House vote",
              "source": "House of Commons",
              "url": "https://www.ourcommons.ca/Members/en/votes/45/1/239",
              "locator": "/roll/0",
              "value": [
                "mp-72029",
                "Dan Albas",
                "Nay",
                "Okanagan Lake West—South Kelowna"
              ],
              "sha256": "8bd2c4fd0cb1932c5cd851539e003c339e9f0a246112337e61da7ce49e0c0334"
            }
          ]
        }
      },
      {
        "direction": "inbound",
        "client": "outside-research-client",
        "server": "opengrotto-canada",
        "tool": "get_record",
        "arguments": {
          "id": "mp-72029",
          "locators": [
            "/fields/Riding"
          ]
        },
        "result": {
          "snapshot": "2026-12-17",
          "citations": [
            {
              "id": "mp-72029",
              "title": "Dan Albas",
              "kind": "MP",
              "source": "House of Commons",
              "url": "https://www.ourcommons.ca/members/en/72029",
              "locator": "/fields/Riding",
              "value": "Okanagan Lake West—South Kelowna",
              "sha256": "6c0b8180a8c66911b87635b0174b140de29d6855eba09fde5f4980fc77070c53"
            }
          ]
        }
      },
      {
        "direction": "inbound",
        "client": "outside-research-client",
        "server": "opengrotto-canada",
        "tool": "get_review_target",
        "arguments": {},
        "result": {
          "target": {
            "id": "c39-example",
            "revision": 1,
            "text": "The House passed C-39 at third reading by 169 to 153. The bill is still before the Senate."
          }
        }
      },
      {
        "direction": "outbound",
        "client": "opengrotto-canada",
        "server": "saved-legisinfo-source",
        "tool": "get_bill_receipt",
        "arguments": {
          "session": "45-1",
          "number": "C-39"
        },
        "result": {
          "billId": "bill-C-39",
          "session": "45-1",
          "sourceUrl": "https://www.parl.ca/legisinfo/en/bills/json?parlsession=45-1",
          "capturedAt": "2026-12-17T22:39:20.133Z",
          "artifactScope": "derived-public-fixture",
          "artifactSha256": "86c829904fea238af02794a9ce107ff6043a3415c2389fb88c4d1fb4e38e4398",
          "bytes": 400,
          "index": 0,
          "pointer": "/0",
          "recordSha256": "6213bd116b2c20d924a9caf32c9dfe1403aea3e01a3ea6c424003480c16fe1a4",
          "record": {
            "NumberCode": "C-39",
            "ParliamentNumber": 45,
            "SessionNumber": 1,
            "ShortTitleEn": "Building Canada Strong Act",
            "LongTitleEn": "An Act respecting certain measures to strengthen the economy",
            "StatusNameEn": "Royal assent received",
            "PassedSenateThirdReadingDateTime": "2026-12-16T05:05:00-05:00",
            "ReceivedRoyalAssentDateTime": "2026-12-16T05:20:00-05:00"
          },
          "retainedFields": [
            "NumberCode",
            "ParliamentNumber",
            "SessionNumber",
            "ShortTitleEn",
            "LongTitleEn",
            "StatusNameEn",
            "PassedSenateThirdReadingDateTime",
            "ReceivedRoyalAssentDateTime"
          ],
          "derivation": "One row and eight named fields selected from the 45-1 LEGISinfo download. The JSON was reserialized for this example.",
          "upstream": {
            "sourceUrl": "https://www.parl.ca/legisinfo/en/bills/json?parlsession=45-1",
            "capturedAt": "2026-12-17T22:39:20.133Z",
            "sha256": "face0c95b722d2133901c127abf3ada755bd846a35ce1cd0937b4b5285cb923e",
            "bytes": 1068901,
            "rows": 211,
            "rowPointer": "/102",
            "note": "Recorded metadata for the complete acquisition. The full upstream bytes are not distributed in this fixture."
          }
        }
      },
      {
        "direction": "inbound",
        "client": "outside-research-client",
        "server": "opengrotto-canada",
        "tool": "propose_change",
        "arguments": {
          "target": {
            "id": "c39-example",
            "revision": 1,
            "text": "The House passed C-39 at third reading by 169 to 153. The bill is still before the Senate."
          },
          "replacement": "The House passed C-39 at third reading by 169 to 153. The Senate passed it at third reading on 16 December 2026, and it received royal assent that day.",
          "evidence": [
            {
              "id": "bill-C-39",
              "locator": "/fields/Status",
              "sha256": "fd875a594ecda89f2af988646ce8af949b46b6642be24949539ee3eadc78d0b6"
            },
            {
              "id": "bill-C-39",
              "locator": "/times/5",
              "sha256": "ed7856d3b38febb06a838ddbe13d6709757cab3ea1842a5fb0935d8ee022b608"
            },
            {
              "id": "bill-C-39",
              "locator": "/times/6",
              "sha256": "5473c15d2b70c50b112b2195b26ca7dc85f14ac95dc2d95066534cf509e93b97"
            },
            {
              "id": "vote-239",
              "locator": "/fields/Yeas",
              "sha256": "f57e5cb1f4532c008183057ecc94283801fcb5afe2d1c190e3dfd38c4da08042"
            },
            {
              "id": "vote-239",
              "locator": "/fields/Nays",
              "sha256": "620c9c332101a5bae955c66ae72268fbcd3972766179522c8deede6a249addb7"
            },
            {
              "id": "vote-239",
              "locator": "/roll/0",
              "sha256": "8bd2c4fd0cb1932c5cd851539e003c339e9f0a246112337e61da7ce49e0c0334"
            },
            {
              "id": "mp-72029",
              "locator": "/fields/Riding",
              "sha256": "6c0b8180a8c66911b87635b0174b140de29d6855eba09fde5f4980fc77070c53"
            }
          ]
        },
        "result": {
          "proposal": {
            "id": "change-6ff64bcd395dbe42690014d872745307972cb9f47edbc508ce989c0e47f3eb4a",
            "target": {
              "id": "c39-example",
              "revision": 1,
              "text": "The House passed C-39 at third reading by 169 to 153. The bill is still before the Senate."
            },
            "replacement": "The House passed C-39 at third reading by 169 to 153. The Senate passed it at third reading on 16 December 2026, and it received royal assent that day.",
            "evidence": [
              {
                "id": "bill-C-39",
                "title": "C-39 · Building Canada Strong Act",
                "kind": "Bill",
                "source": "Parliament of Canada",
                "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-39",
                "locator": "/fields/Status",
                "value": "Royal assent received",
                "sha256": "fd875a594ecda89f2af988646ce8af949b46b6642be24949539ee3eadc78d0b6"
              },
              {
                "id": "bill-C-39",
                "title": "C-39 · Building Canada Strong Act",
                "kind": "Bill",
                "source": "Parliament of Canada",
                "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-39",
                "locator": "/times/5",
                "value": [
                  "Senate Third Reading",
                  "2026-12-16"
                ],
                "sha256": "ed7856d3b38febb06a838ddbe13d6709757cab3ea1842a5fb0935d8ee022b608"
              },
              {
                "id": "bill-C-39",
                "title": "C-39 · Building Canada Strong Act",
                "kind": "Bill",
                "source": "Parliament of Canada",
                "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-39",
                "locator": "/times/6",
                "value": [
                  "Royal Assent",
                  "2026-12-16"
                ],
                "sha256": "5473c15d2b70c50b112b2195b26ca7dc85f14ac95dc2d95066534cf509e93b97"
              },
              {
                "id": "vote-239",
                "title": "Vote 239 · 3rd reading and adoption of Bill C-39, An Act respecting certain measures to strengthen the economy",
                "kind": "House vote",
                "source": "House of Commons",
                "url": "https://www.ourcommons.ca/Members/en/votes/45/1/239",
                "locator": "/fields/Yeas",
                "value": 169,
                "sha256": "f57e5cb1f4532c008183057ecc94283801fcb5afe2d1c190e3dfd38c4da08042"
              },
              {
                "id": "vote-239",
                "title": "Vote 239 · 3rd reading and adoption of Bill C-39, An Act respecting certain measures to strengthen the economy",
                "kind": "House vote",
                "source": "House of Commons",
                "url": "https://www.ourcommons.ca/Members/en/votes/45/1/239",
                "locator": "/fields/Nays",
                "value": 153,
                "sha256": "620c9c332101a5bae955c66ae72268fbcd3972766179522c8deede6a249addb7"
              },
              {
                "id": "vote-239",
                "title": "Vote 239 · 3rd reading and adoption of Bill C-39, An Act respecting certain measures to strengthen the economy",
                "kind": "House vote",
                "source": "House of Commons",
                "url": "https://www.ourcommons.ca/Members/en/votes/45/1/239",
                "locator": "/roll/0",
                "value": [
                  "mp-72029",
                  "Dan Albas",
                  "Nay",
                  "Okanagan Lake West—South Kelowna"
                ],
                "sha256": "8bd2c4fd0cb1932c5cd851539e003c339e9f0a246112337e61da7ce49e0c0334"
              },
              {
                "id": "mp-72029",
                "title": "Dan Albas",
                "kind": "MP",
                "source": "House of Commons",
                "url": "https://www.ourcommons.ca/members/en/72029",
                "locator": "/fields/Riding",
                "value": "Okanagan Lake West—South Kelowna",
                "sha256": "6c0b8180a8c66911b87635b0174b140de29d6855eba09fde5f4980fc77070c53"
              }
            ],
            "status": "pending_review"
          },
          "verification": {
            "status": "matched",
            "checks": [
              "Derived fixture byte count and SHA-256",
              "Selected C-39 row, pointer and canonical SHA-256",
              "Upstream acquisition reference matched to the local manifest; upstream bytes not independently verified",
              "Normalized fields in the reduced atlas"
            ],
            "matchedFields": [
              "session",
              "bill number and short title",
              "long title",
              "status",
              "Senate third reading",
              "royal assent"
            ]
          },
          "outbound": {
            "direction": "outbound",
            "client": "opengrotto-canada",
            "server": "saved-legisinfo-source",
            "tool": "get_bill_receipt",
            "arguments": {
              "session": "45-1",
              "number": "C-39"
            },
            "result": {
              "billId": "bill-C-39",
              "session": "45-1",
              "sourceUrl": "https://www.parl.ca/legisinfo/en/bills/json?parlsession=45-1",
              "capturedAt": "2026-12-17T22:39:20.133Z",
              "artifactScope": "derived-public-fixture",
              "artifactSha256": "86c829904fea238af02794a9ce107ff6043a3415c2389fb88c4d1fb4e38e4398",
              "bytes": 400,
              "index": 0,
              "pointer": "/0",
              "recordSha256": "6213bd116b2c20d924a9caf32c9dfe1403aea3e01a3ea6c424003480c16fe1a4",
              "record": {
                "NumberCode": "C-39",
                "ParliamentNumber": 45,
                "SessionNumber": 1,
                "ShortTitleEn": "Building Canada Strong Act",
                "LongTitleEn": "An Act respecting certain measures to strengthen the economy",
                "StatusNameEn": "Royal assent received",
                "PassedSenateThirdReadingDateTime": "2026-12-16T05:05:00-05:00",
                "ReceivedRoyalAssentDateTime": "2026-12-16T05:20:00-05:00"
              },
              "retainedFields": [
                "NumberCode",
                "ParliamentNumber",
                "SessionNumber",
                "ShortTitleEn",
                "LongTitleEn",
                "StatusNameEn",
                "PassedSenateThirdReadingDateTime",
                "ReceivedRoyalAssentDateTime"
              ],
              "derivation": "One row and eight named fields selected from the 45-1 LEGISinfo download. The JSON was reserialized for this example.",
              "upstream": {
                "sourceUrl": "https://www.parl.ca/legisinfo/en/bills/json?parlsession=45-1",
                "capturedAt": "2026-12-17T22:39:20.133Z",
                "sha256": "face0c95b722d2133901c127abf3ada755bd846a35ce1cd0937b4b5285cb923e",
                "bytes": 1068901,
                "rows": 211,
                "rowPointer": "/102",
                "note": "Recorded metadata for the complete acquisition. The full upstream bytes are not distributed in this fixture."
              }
            }
          }
        }
      }
    ],
    "citations": [
      {
        "id": "bill-C-39",
        "title": "C-39 · Building Canada Strong Act",
        "kind": "Bill",
        "source": "Parliament of Canada",
        "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-39",
        "locator": "/fields/Status",
        "value": "Royal assent received",
        "sha256": "fd875a594ecda89f2af988646ce8af949b46b6642be24949539ee3eadc78d0b6"
      },
      {
        "id": "bill-C-39",
        "title": "C-39 · Building Canada Strong Act",
        "kind": "Bill",
        "source": "Parliament of Canada",
        "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-39",
        "locator": "/times/5",
        "value": [
          "Senate Third Reading",
          "2026-12-16"
        ],
        "sha256": "ed7856d3b38febb06a838ddbe13d6709757cab3ea1842a5fb0935d8ee022b608"
      },
      {
        "id": "bill-C-39",
        "title": "C-39 · Building Canada Strong Act",
        "kind": "Bill",
        "source": "Parliament of Canada",
        "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-39",
        "locator": "/times/6",
        "value": [
          "Royal Assent",
          "2026-12-16"
        ],
        "sha256": "5473c15d2b70c50b112b2195b26ca7dc85f14ac95dc2d95066534cf509e93b97"
      },
      {
        "id": "vote-239",
        "title": "Vote 239 · 3rd reading and adoption of Bill C-39, An Act respecting certain measures to strengthen the economy",
        "kind": "House vote",
        "source": "House of Commons",
        "url": "https://www.ourcommons.ca/Members/en/votes/45/1/239",
        "locator": "/fields/Yeas",
        "value": 169,
        "sha256": "f57e5cb1f4532c008183057ecc94283801fcb5afe2d1c190e3dfd38c4da08042"
      },
      {
        "id": "vote-239",
        "title": "Vote 239 · 3rd reading and adoption of Bill C-39, An Act respecting certain measures to strengthen the economy",
        "kind": "House vote",
        "source": "House of Commons",
        "url": "https://www.ourcommons.ca/Members/en/votes/45/1/239",
        "locator": "/fields/Nays",
        "value": 153,
        "sha256": "620c9c332101a5bae955c66ae72268fbcd3972766179522c8deede6a249addb7"
      },
      {
        "id": "vote-239",
        "title": "Vote 239 · 3rd reading and adoption of Bill C-39, An Act respecting certain measures to strengthen the economy",
        "kind": "House vote",
        "source": "House of Commons",
        "url": "https://www.ourcommons.ca/Members/en/votes/45/1/239",
        "locator": "/roll/0",
        "value": [
          "mp-72029",
          "Dan Albas",
          "Nay",
          "Okanagan Lake West—South Kelowna"
        ],
        "sha256": "8bd2c4fd0cb1932c5cd851539e003c339e9f0a246112337e61da7ce49e0c0334"
      },
      {
        "id": "mp-72029",
        "title": "Dan Albas",
        "kind": "MP",
        "source": "House of Commons",
        "url": "https://www.ourcommons.ca/members/en/72029",
        "locator": "/fields/Riding",
        "value": "Okanagan Lake West—South Kelowna",
        "sha256": "6c0b8180a8c66911b87635b0174b140de29d6855eba09fde5f4980fc77070c53"
      }
    ],
    "receipt": {
      "billId": "bill-C-39",
      "session": "45-1",
      "sourceUrl": "https://www.parl.ca/legisinfo/en/bills/json?parlsession=45-1",
      "capturedAt": "2026-12-17T22:39:20.133Z",
      "artifactScope": "derived-public-fixture",
      "artifactSha256": "86c829904fea238af02794a9ce107ff6043a3415c2389fb88c4d1fb4e38e4398",
      "bytes": 400,
      "index": 0,
      "pointer": "/0",
      "recordSha256": "6213bd116b2c20d924a9caf32c9dfe1403aea3e01a3ea6c424003480c16fe1a4",
      "record": {
        "NumberCode": "C-39",
        "ParliamentNumber": 45,
        "SessionNumber": 1,
        "ShortTitleEn": "Building Canada Strong Act",
        "LongTitleEn": "An Act respecting certain measures to strengthen the economy",
        "StatusNameEn": "Royal assent received",
        "PassedSenateThirdReadingDateTime": "2026-12-16T05:05:00-05:00",
        "ReceivedRoyalAssentDateTime": "2026-12-16T05:20:00-05:00"
      },
      "retainedFields": [
        "NumberCode",
        "ParliamentNumber",
        "SessionNumber",
        "ShortTitleEn",
        "LongTitleEn",
        "StatusNameEn",
        "PassedSenateThirdReadingDateTime",
        "ReceivedRoyalAssentDateTime"
      ],
      "derivation": "One row and eight named fields selected from the 45-1 LEGISinfo download. The JSON was reserialized for this example.",
      "upstream": {
        "sourceUrl": "https://www.parl.ca/legisinfo/en/bills/json?parlsession=45-1",
        "capturedAt": "2026-12-17T22:39:20.133Z",
        "sha256": "face0c95b722d2133901c127abf3ada755bd846a35ce1cd0937b4b5285cb923e",
        "bytes": 1068901,
        "rows": 211,
        "rowPointer": "/102",
        "note": "Recorded metadata for the complete acquisition. The full upstream bytes are not distributed in this fixture."
      }
    },
    "verification": {
      "status": "matched",
      "checks": [
        "Derived fixture byte count and SHA-256",
        "Selected C-39 row, pointer and canonical SHA-256",
        "Upstream acquisition reference matched to the local manifest; upstream bytes not independently verified",
        "Normalized fields in the reduced atlas"
      ],
      "matchedFields": [
        "session",
        "bill number and short title",
        "long title",
        "status",
        "Senate third reading",
        "royal assent"
      ]
    },
    "proposal": {
      "id": "change-6ff64bcd395dbe42690014d872745307972cb9f47edbc508ce989c0e47f3eb4a",
      "target": {
        "id": "c39-example",
        "revision": 1,
        "text": "The House passed C-39 at third reading by 169 to 153. The bill is still before the Senate."
      },
      "replacement": "The House passed C-39 at third reading by 169 to 153. The Senate passed it at third reading on 16 December 2026, and it received royal assent that day.",
      "evidence": [
        {
          "id": "bill-C-39",
          "title": "C-39 · Building Canada Strong Act",
          "kind": "Bill",
          "source": "Parliament of Canada",
          "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-39",
          "locator": "/fields/Status",
          "value": "Royal assent received",
          "sha256": "fd875a594ecda89f2af988646ce8af949b46b6642be24949539ee3eadc78d0b6"
        },
        {
          "id": "bill-C-39",
          "title": "C-39 · Building Canada Strong Act",
          "kind": "Bill",
          "source": "Parliament of Canada",
          "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-39",
          "locator": "/times/5",
          "value": [
            "Senate Third Reading",
            "2026-12-16"
          ],
          "sha256": "ed7856d3b38febb06a838ddbe13d6709757cab3ea1842a5fb0935d8ee022b608"
        },
        {
          "id": "bill-C-39",
          "title": "C-39 · Building Canada Strong Act",
          "kind": "Bill",
          "source": "Parliament of Canada",
          "url": "https://www.parl.ca/legisinfo/en/bill/45-1/c-39",
          "locator": "/times/6",
          "value": [
            "Royal Assent",
            "2026-12-16"
          ],
          "sha256": "5473c15d2b70c50b112b2195b26ca7dc85f14ac95dc2d95066534cf509e93b97"
        },
        {
          "id": "vote-239",
          "title": "Vote 239 · 3rd reading and adoption of Bill C-39, An Act respecting certain measures to strengthen the economy",
          "kind": "House vote",
          "source": "House of Commons",
          "url": "https://www.ourcommons.ca/Members/en/votes/45/1/239",
          "locator": "/fields/Yeas",
          "value": 169,
          "sha256": "f57e5cb1f4532c008183057ecc94283801fcb5afe2d1c190e3dfd38c4da08042"
        },
        {
          "id": "vote-239",
          "title": "Vote 239 · 3rd reading and adoption of Bill C-39, An Act respecting certain measures to strengthen the economy",
          "kind": "House vote",
          "source": "House of Commons",
          "url": "https://www.ourcommons.ca/Members/en/votes/45/1/239",
          "locator": "/fields/Nays",
          "value": 153,
          "sha256": "620c9c332101a5bae955c66ae72268fbcd3972766179522c8deede6a249addb7"
        },
        {
          "id": "vote-239",
          "title": "Vote 239 · 3rd reading and adoption of Bill C-39, An Act respecting certain measures to strengthen the economy",
          "kind": "House vote",
          "source": "House of Commons",
          "url": "https://www.ourcommons.ca/Members/en/votes/45/1/239",
          "locator": "/roll/0",
          "value": [
            "mp-72029",
            "Dan Albas",
            "Nay",
            "Okanagan Lake West—South Kelowna"
          ],
          "sha256": "8bd2c4fd0cb1932c5cd851539e003c339e9f0a246112337e61da7ce49e0c0334"
        },
        {
          "id": "mp-72029",
          "title": "Dan Albas",
          "kind": "MP",
          "source": "House of Commons",
          "url": "https://www.ourcommons.ca/members/en/72029",
          "locator": "/fields/Riding",
          "value": "Okanagan Lake West—South Kelowna",
          "sha256": "6c0b8180a8c66911b87635b0174b140de29d6855eba09fde5f4980fc77070c53"
        }
      ],
      "status": "pending_review"
    },
    "review": {
      "status": "pending_review",
      "published": false
    }
  },
  "costs": {
    "schema": "opengrotto.grid-costs-run.v1",
    "transport": "stdio",
    "client": "outside-cost-client",
    "server": "opengrotto-canada",
    "tool": "check_grid_costs",
    "arguments": {
      "cost": 12000000,
      "secured": 6000000,
      "conditional": 3000000
    },
    "result": {
      "schema": "opengrotto.grid-costs.v1",
      "currency": "CAD",
      "inputs": {
        "cost": 12000000,
        "secured": 6000000,
        "conditional": 3000000
      },
      "preOpeningExposure": 6000000,
      "firm": {
        "covered": 6000000,
        "gap": 6000000,
        "percent": 50,
        "conditionalCounted": false
      },
      "fulfilled": {
        "covered": 9000000,
        "gap": 3000000,
        "percent": 75,
        "conditionalCounted": true
      },
      "payer": "unknown",
      "assumption": "The conditional amount counts only if the payment condition is fulfilled. The model assigns no payer for the uncovered balance.",
      "scenario": "Lakebridge is a fictional exercise. The numeric inputs are illustrative amounts supplied by the caller.",
      "officialContext": {
        "publisher": "Ontario Ministry of Energy and Mines",
        "noticeId": "026-1279",
        "title": "Energy Proposals in the Strengthening Sovereignty and Affordability Act, 2026",
        "url": "https://ero.ontario.ca/notice/026-1279",
        "posted": "2026-12-07",
        "updated": "2026-12-09",
        "consultationCloses": "2027-01-21",
        "stage": "Proposed framework at the December 9, 2026 update.",
        "illustration": "All amounts are illustrative inputs for the fictional Lakebridge grid-upgrade exercise or a separate adaptation. They are supplied by the record’s author."
      },
      "scope": [
        "The notice proposes authority for a future data-centre cost recovery framework. It supplies none of the scenario amounts.",
        "The gap is the portion of the illustrative cost left uncovered in the selected scenario. The model does not assign this cost to households, a utility or a developer.",
        "A conditional amount only counts in the fulfilled scenario. No contract, fulfilment, payment, tariff or actual project cost is verified."
      ]
    }
  }
};
