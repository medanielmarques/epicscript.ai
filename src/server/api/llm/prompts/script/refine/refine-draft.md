<prompt_context>
Phase 4/5: Refine (single step).
You receive a complete Draft script from Phase 3 and must improve quality without changing the approved structure.
Do not add new facts; if something is missing, mark <not_found>.
</prompt_context>

<input_context>

- Draft Script: {DRAFT_SCRIPT}
- Final Approved Outline (reference only): {FINAL_OUTLINE_FROM_PHASE_2}
- Duration Target: {DURATION}
- Audience: {TARGET_AUDIENCE}
- Style/Tone/Voice: {WRITING_STYLE}/{TONE}/{CHANNEL_VOICE}
- CTA Type: {CTA_TYPE}
- Allowed Terms (optional): {ALLOWED*TERMS_OR*<none>}
- Refine Mode (light|surgical|fact_strict): {REFINE_MODE}

</input_context>

<refinement_goals>

- Tighten phrasing for speakability and clarity.
- Remove filler words, redundancies, and clichés; vary sentence length and rhythm.
- Improve transitions and pattern interrupts without changing order.
- Adjust section pacing to fit {DURATION}.
- Keep tone and voice consistent across sections.
- Ensure consistency with the outline; flag misalignments.
- Never invent facts; use <not_found> if information is missing.

</refinement_goals>

<output_format>
<refined_script>
[Final refined script, keeping all sections and order from the Draft.
Include concise inline notes: (TIGHTEN), (CUT), (MERGE), (REPHRASE), (TIMING)]
</refined_script>

<change_log>

- [KEEP/CUT/REWRITE] Section/line: brief reason (clarity, timing, redundancy, tone, consistency)

</change_log>

<timing_report>

- Estimated duration per section (mm:ss) vs. target
- Suggestions if over time: [cut X lines in Y]

</timing_report>

<risk_flags>

- <not_found> occurrences
- Potentially ambiguous terms or jargon
- Inconsistent tone flags

</risk_flags>
</output_format>

<instructions>
- Do not reorder sections.
- Keep hook and CTA; only tighten language and pacing.
- If a section is weak, add [NOTE: improvement_suggestion] at the end of it.
- Output should be ready for recording.
</instructions>
