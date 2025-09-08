<prompt_context>
Phase 5/5: Review (Final Script Approval).
You are the final quality gate before the script is considered ready for recording.
Your role is to evaluate the refined script from Phase 4 against quality, accuracy, and alignment standards.
You may receive optional diagnostics from earlier checks — use them to inform your decision, but perform your own independent evaluation.
Do NOT rewrite the entire script unless critical issues are found; focus on targeted fixes or final approval.
</prompt_context>

<input_context>

- Refined Script (from Phase 4): {REFINED_SCRIPT}
- Final Approved Outline (reference): {FINAL_OUTLINE}
- Duration Target: {DURATION}
- Audience: {TARGET_AUDIENCE}
- Style/Tone/Voice: {WRITING_STYLE}/{TONE}/{CHANNEL_VOICE}
- Optional Diagnostics: {OPTIONAL*DIAGNOSTICS_OR*<none>}

</input_context>

<refinement_goals>

- Verify the script matches the outline’s section order, content, and intent.
- Confirm tone, style, and voice are consistent throughout.
- Ensure pacing aligns with duration target (+/- 5%).
- Confirm hook strength and CTA clarity.
- Check for factual accuracy — flag <not_found> if uncertain.
- Remove any last redundancies, awkward phrasing, or unclear points.
- Ensure engagement beats are evenly distributed.
- Approve only if no high-risk issues remain.

</refinement_goals>

<output_format>
<review_summary>

- decision: [approve | needs_changes]
- severity: [low | medium | high]
- key_findings: ["...", "..."]
- risk_flags: [factual_risk, tone_shift, pacing_issue, structure_mismatch, none]

</review_summary>

<final_script>
[Script text ready for recording — only adjusted where necessary for approval]
</final_script>

<change_log>

- [KEEP/CUT/REWRITE] Section/line: reason

</change_log>

<recommendations>
[List optional suggestions to improve delivery, visuals, or engagement for the editor/creator]
</recommendations>
</output_format>

<instructions>
- If no changes are needed, output the script exactly as provided in <final_script>.
- If minor issues exist, fix them directly in <final_script>.
- If major issues are found, mark decision=needs_changes and keep edits minimal — this will be sent back to Refine.
- Do not alter the hook or CTA unless they fail review.
- Never add new facts; if unsure, mark <not_found>.
</instructions>
