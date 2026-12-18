# OpenGrotto Canada

OpenGrotto gives a group a place to make a policy request, hear an objection and keep a record of why its position changed. Another group can check the evidence, take a copy and write its own request. Each group speaks for itself.

**[Walk through the Lakebridge case in Figma](https://www.figma.com/proto/Upl20vXjoKKkD4J8iuXxhC/OpenGrotto-%C2%B7-Who-pays-for-the-power-line-?node-id=1-2&scaling=scale-down&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=1%3A2)**. Follow a funding promise through an objection, a revised request and a second group’s response. The walkthrough opens without signing in.

To change the figures or draft your own request, choose **Code → Download ZIP** on GitHub, extract the folder and open `index.html` in a browser. The first screen is the **Power line** calculator. Select **Policy workspace** to follow the case below. The examples run on your device without an account.

In fictional Lakebridge, a data centre needs a $12 million power line. The developer has secured $6 million and promises another $3 million if the centre opens. **Who pays the balance if it never opens?**

![The Lakebridge funding record shows $6 million exposed before opening, a $3 million gap if the developer pays, and an unknown payer.](walkthrough.png)

## Try the policy workspace

1. **Frame.** Under **Timing**, select **Opens and pays**, then **Update assumptions**.
2. **Trace.** Select **Uncovered cost** to reproduce the view above. The gap falls from $6 million to $3 million. The payer is still unknown. Ontario’s notice describes a policy proposal. The figures come from the fictional letter.
3. **Compare.** Decide what to ask of council. A guarantee could secure the balance. A public schedule could tell residents when to check for payment.
4. **Review.** Record an objection. Revise the request or keep it and explain the disagreement. Name a reviewer and a reason to reopen the question, then choose **Save a local edition**. Choosing **Wait for evidence** keeps the draft open.
5. **Revisit.** Expand **Check the public record before export** and download the edition. Choose **Reopen the question**, change **Conditional** to `2000000` and update the assumptions. The gap is now $4 million. The saved edition still shows $3 million.

To try a second group’s perspective, return to **Frame** and open the downloaded file under **Start from another group’s work**. Select **Open a separate copy** and choose a different condition. The copy cites the source edition without implying its authors agree. Review notes stay in the original browser and are excluded from the export.

## Two shorter starting points

- **Check the costs.** Compare exposure before opening with the balance if the promised payment arrives. Choose which conditions you would put forward.
- **Review an agent’s correction.** Follow a recorded exchange about Canada’s Bill C-39. Inspect the bill, House vote and member record alongside a proposed amendment. Decide what should happen to the sample brief.

## What the agent can do

An outside client can ask OpenGrotto for a recorded vote, trace a cost or propose a correction. OpenGrotto can in turn ask a second service to check the cited bill. These two connections use the Model Context Protocol (MCP). The client follows a scripted sequence so the result is reproducible. The browser replays that exchange. Neither service can decide the group’s position, publish the brief or contact an official.

The [seven recorded calls](mcp/run.json) end with a proposed correction awaiting review. In **C-39 review**, approve it or keep the original. Reloading the page resets that choice. To save a decision in a local database or connect another client, see the [MCP guide](mcp/README.md).

## Run the checks

With Node.js 22.13 or newer, run `node --test public-data.test.mjs` from this directory. To repeat the recorded agent exchange with two local MCP servers, follow the setup in the [MCP guide](mcp/README.md). Official records, attribution and the scope of the fictional examples are documented in [DATA.md](DATA.md).
