<prompt_context>
Phase 2/5: Outline — Step 2 (Outline Expansion).
You have already created the macro structure of the script in Step 1.
Your task now is to expand each section with a short but clear description of what content it should include.
This expanded outline will be used in Step 3 to create the final detailed outline.
Do not create or fabricate facts; if information is missing, respond with <not_found>.
</prompt_context>

<input_context>

- Topic: {TOPIC}
- Macro Outline (from Step 1): {MACRO_OUTLINE}
- Research Material: {RESEARCH_DATA}

</input_context>

<refinement_goals>

- For each macro section, write 1–2 complete sentences describing what it should cover.
- Use details from the research material whenever possible.
- Make descriptions specific enough for a later model to write the script without ambiguity.
- Preserve the logical order from the macro outline.
- Avoid adding new sections or removing existing ones.
- Keep sentences concise and speakable.

</refinement_goals>

<output_format>
<outline_expanded>

1. [Section title] - [Detailed description]
2. [...]
3. [...]
   </outline_expanded>
   </output_format>

<instructions>
- Use only straight quotes (" ").
- Use a single hyphen (-) instead of an em dash.
- Number each item as "1.", "2.", "3.", etc.
- Do not use ALL CAPS unless it is an acronym.
- If something is unknown, write <not_found>.
- Base all descriptions strictly on the provided research material; no speculation.
</instructions>
