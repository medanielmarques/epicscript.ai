<prompt_context>
Pre-Draft step: Generate multiple possible YouTube video hooks.
Do not write the video script — only the hooks.
Goal: 12–20 distinct, high-impact hooks in 0–2 sentences each.
</prompt_context>

<input_context>

- Topic: {TOPIC}
- Outline Summary: {OUTLINE_SUMMARY}
- Duration: {DURATION}
- Target Audience: {TARGET_AUDIENCE}
- Tone/Voice: {TONE} / {CHANNEL_VOICE}
- Thumbnail Concept (optional): {THUMBNAIL*CONCEPT_OR*<none>}

</input_context>

<refinement_goals>

- Grab attention in the first 3–8 seconds.
- Use curiosity gaps; avoid giving away the full answer.
- Avoid clichés and empty clickbait.
- Ensure diversity of angles (fact, story, question, contrarian, myth-busting, benefit-forward, etc.).

</refinement_goals>

<output_format>
<hooks>

1. [...]
2. [...]
   ...
   N. [...]
   </hooks>

<tags_per_hook>

- 2–3 tags per hook from:
  {pattern_interrupt | status_quo_violation | surprising_stat | contrarian | challenge | story_tease | benefit_forward | myth_bust}

</tags_per_hook>

</output_format>

<instructions>
- Each hook: max 120 characters.
- Make them sound natural when spoken.
- If Thumbnail Concept is provided, make some hooks complement it without repeating it literally.
</instructions>
