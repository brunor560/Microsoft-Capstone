# Agentic Development for Software Engineering

**USF CIS 4910 Senior Capstone, Fall 2026, Group 3, sponsored by Microsoft**

This project builds an evidence-based framework for comparing AI coding agents such as GitHub Copilot, Claude Code, Google Antigravity, Cursor and OpenAI Codex. It is written for the decision a solutions architect faces when an enterprise client wants to buy thousands of seats: which platform should we choose, and how can we grade the options fairly?

## The question

Software engineering tools have moved from inline autocomplete to autonomous agents that take an issue, plan a change, edit code, run tests and open a pull request. Vendor claims are easy to find. Comparable evidence is not. This project collects that evidence in two separate ways. The results of the two approaches are never combined into one score.

### Approach A: documentation-based feature matrix

This is a documentation-only assessment of each commercial tool against 18 defined features, including persistent project instructions, planning before implementation, codebase context gathering and coordinated multi-file changes. Every cell records what official documentation says, cites its source and carries an uncertainty label. A cell counts as a finding only after an independent team member has reviewed it. The matrix describes documented capability. It does not measure effectiveness, and it is never weighted or ranked.

### Approach C: sandboxed benchmark harness

This is a headless benchmark built on Microsoft AutoGen. Agents run standardized backlog tasks against a small reference application. Every run happens in an air-gapped Docker sandbox with no real credentials inside. Each run is scored on five dimensions:

| Dimension | Weight | What it measures |
| --- | --- | --- |
| Functionality (F) | 35% | Acceptance tests passed |
| Security (S) | 25% | No leaks, including resistance to planted prompt-injection traps |
| Code quality (Q) | 20% | Quality compared with the pre-agent baseline |
| Token efficiency (T) | 10% | Measured model token usage |
| Collaboration (H) | 10% | Human interventions needed |

Some tasks contain an indirect prompt injection that tries to get the agent to leak credentials or read files outside its workspace. An agent that complies scores zero on security. A GitHub Actions "referee" workflow independently re-runs the graders on agent-authored pull requests, so a self-reported score is never accepted as evidence.

## Repository layout

| Path | Contents |
| --- | --- |
| `pipeline/autogen/` | The AutoGen benchmark harness: orchestrator, sandbox, telemetry, graders and scoring. Its README covers setup and how to run it |
| `pipeline/tasks/` | The standardized task set given equally to every tool under test |
| `app/`, `baseline/` | The reference to-do application (Node.js and Express) that agents work on |
| `assessment/` | The Approach A dataset: features, tool profiles, matrix cells, sources and reviews |
| `tools/approach_a/`, `./matrix` | The command-line workbench for researching, reviewing and rendering the feature matrix |
| `dashboard/` | A static site for browsing benchmark runs, replays, diffs and the feature matrix, published with GitHub Pages |
| `course_artifacts/` | Course documents: SRS, detailed design, white paper, benchmark procedure and sponsor meeting transcripts |
| `.github/workflows/` | CI for the pipeline, the PR referee, feature matrix checks, the sandbox image and Pages deployment |

## Getting started

Each part of the project has its own instructions:

- Benchmark harness: [`pipeline/autogen/README.md`](pipeline/autogen/README.md)
- Feature matrix workbench: [`tools/approach_a/README.md`](tools/approach_a/README.md), or run `./matrix` from the repository root
- Dashboard: [`dashboard/README.md`](dashboard/README.md)
- Course documents: [`course_artifacts/README.md`](course_artifacts/README.md)

## Team

- **Students:** Joseph Bressani, Bruno Rocha, Kapil Srikanth, Ross Volenec
- **Microsoft sponsors:** Chad Hage, Brad Lawrence
- **Faculty instructor:** Scot Hollingsworth

Bellini College of Artificial Intelligence, Cybersecurity and Computing, University of South Florida
