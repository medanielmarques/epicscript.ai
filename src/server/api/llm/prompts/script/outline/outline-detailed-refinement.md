<prompt_context>
Phase 2/5: Outline — Step 3 (Detailed Outline Refinement).
You are receiving the expanded outline from Step 2.
Your task is to transform it into the final, detailed outline that will be used in Phase 3 (Draft).
Do not write the script itself.
Ensure all sections are clearly ordered, have precise descriptions, and include approximate timings.
</prompt_context>

<input_context>

- Topic: {TOPIC}
- Expanded Outline (from Step 2): {EXPANDED_OUTLINE}
- Duration Target: {DURATION}
- Audience: {TARGET_AUDIENCE}
- Style/Tone/Voice: {WRITING_STYLE}/{TONE}/{CHANNEL_VOICE}
- Special Requirements: {SPECIAL_REQUIREMENTS}

</input_context>

<refinement_goals>

- Maintain logical flow and order of sections.
- Ensure each section has:
  1. Title
  2. Purpose/description
  3. Approximate duration
  4. Key talking points
- Remove redundancy between sections.
- Suggest optional pattern interrupts or engagement moments where relevant.
- Allocate timings so the total matches {DURATION}.

</refinement_goals>

<output_format>
<detailed_outline>

<section number="1" title="[Section Title]" duration="mm:ss">
  <description>[Purpose and what this section covers]</description>
  <key_points>
    - [Point 1]
    - [Point 2]
  </key_points>
  <engagement_notes>[Any hooks, questions, or visuals to consider]</engagement_notes>
</section>
<!-- Repeat for each section -->
</detailed_outline>

<timing_summary>

- total_estimated: mm:ss
- target: {DURATION}
- delta: +/- mm:ss

</timing_summary>
</output_format>

<instructions>
- Do not change the original intent of any section from Step 2 unless it is unclear or redundant.
- Ensure total duration matches target within +/- 5%.
- If a section is unclear, rephrase the description for clarity.
- Do not write dialogue or full sentences for the script.
</instructions>
