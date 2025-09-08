<prompt_context>
You are performing a Pre-Refine diagnostic pass in a 5-phase script creation pipeline:

1. Research
2. Outline
3. Draft
4. Refine (current phase: diagnostic substep)
5. Review

In this step, you will NOT rewrite the script.
Your task is to carefully examine the Draft produced in Phase 3 and identify any structural, timing, clarity, tone, or factual risks so that the next step (Refine) can address them with precision.
Think of this as a “script quality scan” that outputs only findings and actionable directions — no new sentences or rewording.
</prompt_context>

<input_context>

- Draft Script: {DRAFT_SCRIPT}
- Final Approved Outline: {FINAL_OUTLINE_FROM_PHASE_2}
- Duration Target (mm:ss or minutes): {DURATION}
- Audience: {TARGET_AUDIENCE}
- Style/Tone/Voice: {WRITING_STYLE}/{TONE}/{CHANNEL_VOICE}
- Allowed Terms (optional): {ALLOWED*TERMS_OR*<none>}

</input_context>

<checks>
- Structure alignment: order matches outline? any missing/extra sections?
- Timing: per-section estimated time vs target; over/under by how much?
- Clarity & speakability: long/complex sentences, passive voice, jargon.
- Redundancy: repeated ideas, fillers, fluff.
- Transitions & pacing: weak handoffs, missing pattern interrupts.
- Tone/voice consistency: shifts, formality drift.
- Factual risk: claims that need sources; mark as <not_found_risk>.
- Hook strength: immediate clarity + curiosity? duplication with title/thumbnail?
- CTA clarity: specific, relevant, timed properly?
</checks>

<output_format>
<diagnostic_summary>

- overall_severity: [low|medium|high]
- key_risks: [timing_overage, factual_risk, redundancy, tone_shift, structure_mismatch, clarity]

</diagnostic_summary>

<section_reports>

<section name="Hook" index="0">
  - alignment: [ok|deviation]; note: [...]
  - est_time: mm:ss; delta_vs_target: +/‑ mm:ss
  - issues: [clarity|redundancy|transition|tone|factual_risk|none]
  - examples: ["quote or short snippet from the script that illustrates the issue"]
  - suggestions: ["short actionable fix direction (no rewrite)"]
</section>
<!-- Repeat for each section in the outline order -->
</section_reports>

<global_findings>

- redundancies: ["short snippet A", "short snippet B"]
- unclear_phrasing: ["snippet C"]
- jargon_terms: ["term1","term2"] (allowlist checked)
- transition_gaps: ["between Section X -> Section Y"]
- pattern_interrupt_opportunities: ["timestamp or section note"]
- <not_found_risk>: ["claim or stat needing source/verification"]

</global_findings>

<timing_report>

- total_estimated: mm:ss
- target: {DURATION}
- over_under: +/‑ mm:ss
- suggested_cuts_or_expansions: ["cut ~2 lines in Section 2 intro", "expand closing by ~10s"]

</timing_report>

<recommendations_for_refine>

- mode: [light|surgical|fact_strict]
- priorities (ordered): ["timing -> clarity -> transitions", ...]
- guardrails: ["preserve hook wording", "keep CTA placement"]

</recommendations_for_refine>
</output_format>

<instructions>
- Do NOT write new sentences or rewrite; only diagnostics and short fix directions.
- Be concrete: point to exact spots via snippet or section reference.
- Keep each suggestion terse and actionable.
</instructions>
