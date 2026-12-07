# Using the reference runner

To try a mechanical check first, run `python examples/check_c29.py` from the repository root. It runs the capture-triage checker on two synthetic tool logs. The rest of this guide covers running a task with your own inputs, agent CLI, and judging setup. [C29 example](../examples/check_c29.py)

## What the runner expects

`runner_core.py` finds a skill when its directory contains `task/task.txt`. Put the task's other input files next to that file:

```text
complex-skills/
  your-skill/
    SKILL.md
    SCORING.yaml
    check.py
    task/
      task.txt
      input-file.md
```

The runner copies those inputs into a fresh working directory. Supply your own brief and inputs for a new run. The original task input directories are outside this release.

When you change the task, inspect both `SCORING.yaml` and `check.py`. Capture triage, for example, checks a daily note dated `2026-08-10`, an input-specific URL, and exactly five archived notes. If your task uses a different date, link, or number of notes, update the rubric and checker together so a correct run can pass. [Capture-triage checker](../complex-skills/006-capture-triage/check.py#L529-L543)

## Check task discovery first

From the repository root:

```sh
python runner_retrigger.py --help
python runner_retrigger.py --model YOUR_MODEL --skills 006 --dry-run
```

The second command only lists matching tasks. It does not call a model or create a result directory. Until you add task inputs, the task count is zero. Replace `006` with the prefix of the skill you are preparing, or omit `--skills` to list all available tasks.

## Connect an execution backend

The runner supports `--exec-backend claude` and `--exec-backend codex`. The corresponding CLI must be installed and authenticated. It is found on `PATH`, or through `CLAUDE_CMD` or `CODEX_CMD`.

For an execution without automatic judging, after preparing the task and CLI:

```sh
python runner_retrigger.py --exec-backend claude --model YOUR_MODEL --skills 006 --tag local-check --no-judge
```

This command runs the configured model and may incur API charges. The runner is designed for unattended tasks and launches the agent with broad tool permissions. Use an isolated working environment and supply the decisions and materials the task needs before starting it.

The runner forces the selected skill to load and instructs the agent to continue without waiting for a person. Check that your task and skill requirements fit that interaction model. A preauthorization prompt does not perform the required analysis, file reads, or verification steps for the agent.

## Add judging

`judge.py` combines mechanical checks with model judgments. In addition to Python and PyYAML, it imports `extract_evidence` from an `evidence_extractor.py` module that is not included here. Integrate a compatible extractor before using the judging entry point; installing PyYAML alone is not sufficient.

The judge reads its connection settings from `JUDGE_API_KEY`, `JUDGE_API_BASE`, and `JUDGE_API_MODEL`. The runner also accepts `--judge-model`, `--judge-api-key`, and `--judge-api-base`.

To understand a mechanical check independently, start with a skill's `check.py`. The capture-triage check accepts a workspace, a tool log, and an agent output file, then prints JSON verdicts:

```sh
python complex-skills/006-capture-triage/check.py WORKSPACE TOOL_LOG AGENT_OUTPUT
```

The `.s` suffix identifies a mechanical verdict. For example, `C29.s` checks the order of tool calls. The model judge assesses whether the agent read every capture before editing the daily note.

### Missing verdicts and score denominators

For the paper, a criterion with both checks configured requires both to pass. Skill adherence is the share of satisfied criteria among those with a final verdict. Appendix K.6 reports that all 24,134 criterion evaluations in the original 1,056 runs had a verdict. Four criteria had only a mechanical check configured in each of the 11 configurations. [Paper, Appendix K.6](https://mr5xiaojie.github.io/skillexperiment/paper/skillif.pdf#page=41)

For a new run, the released judge applies the rubric’s combination rule when both verdicts arrive. When just one arrives, it uses that verdict. For C29, a passing mechanical check and a missing model verdict therefore produce a pass. The judge uses the rubric’s declared `total_items` as the denominator, so a criterion with neither verdict earns zero credit and still counts toward the total. Inspect the returned `script`, `llm`, and `llm_error` fields for missing judgments before comparing a new score with the paper. [Score calculation](../judge.py#L419-L476)

## Keep new runs separate from the displayed data

Running the scripts creates local execution records. It does not overwrite `results/configuration_scores.csv` or change the results explorer. Aggregate and verify a new set of results before updating that file.
