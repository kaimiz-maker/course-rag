# Course RAG · Buoy Lab

How can a student check an answer without searching an entire document? This standalone example lets you inspect the exact passage behind each response. All twelve passages describe a fictional wave forecasting lab.

[Static preview](assets/preview.png) · [Search engine](engine.js) · [Evaluation cases](test.js)

![A validation question, a synonym query, a keyword-only comparison and an unsupported question](assets/walkthrough.gif)

## Try it in one minute

Open **index.html** directly in a browser. Keep **engine.js** beside it. No server, sign-in, API key or download is required after cloning.

1. Ask **Why is there a gap before validation?** Expand D03 and compare the supporting text with the answer.
2. Click **What triggers alarms?** Switch from hybrid search to BM25. The guide uses “warning” instead of “alarms.”
3. Click **Who won the race?** The guide has no evidence for that question.

## Design

```mermaid
flowchart LR
  A[Question] --> B[BM25]
  A --> C[Concept overlap]
  B --> D[Rank passages]
  C --> D
  D --> E{Evidence gate}
  E -->|Weak| F[Abstain]
  E -->|Pass| G[Quote and passage ID]
  G -. Optional CLI .-> H[Local generation]
```

The browser quotes the selected passage verbatim. It searches only the in-memory guide in [engine.js](engine.js), never a file system or vector store. No query is saved by the application.

- BM25 scores the title, example question and passage with k1 = 1.2 and b = 0.75.
- Hybrid ranking weights saturated BM25 by 40%, cosine similarity of binary concept vectors by 35% and title/question coverage by 25%. The concept vocabulary is hand-written. There are no neural embeddings.
- The top hit must cover at least 60% of query concepts and match at least 34% in the title or example question. Both search modes use this gate. It can miss paraphrases or return an irrelevant passage on a related topic. It does not verify factual entailment.

## Reproduce the checks

With Node.js 20 or newer, run `node test.js`. No npm dependencies are required.

| Mode | Correct top passage | Correct accepted answers |
| --- | ---: | ---: |
| BM25 | 10/12 | 10/12 |
| Hybrid | 12/12 | 12/12 |

These are hand-written development examples tailored to the vocabulary. The script also checks all canonical prompts, five rejection cases and quotation fidelity. The difference illustrates how synonyms affect retrieval. It cannot estimate performance on new materials.

## Optional local generation

If Ollama is running locally and **qwen2.5:0.5b** is already installed, run:

```sh
node generate.js "What triggers alarms?"
```

The CLI sends the question and one fictional passage to the loopback endpoint. It prints the model response with a separately attached source identifier and the verbatim evidence. Check the answer against that evidence. The generator can introduce errors. The browser never calls this service.

## Project context

I designed the question-to-answer workflow and citation interface in the original team project. I rebuilt this small demonstration separately to explain that design with shareable examples. It contains no original classroom content, project history or team code. The benchmark above applies only to this implementation.

