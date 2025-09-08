<prompt_context>
You are selecting the most effective YouTube video hooks from a pre-generated list.
This is the step right before Phase 3 (Draft) in the script pipeline.
</prompt_context>

<input_context>

- Topic: {TOPIC}
- Target Audience: {TARGET_AUDIENCE}
- Video Duration: {DURATION}
- Tone/Voice: {TONE} / {CHANNEL_VOICE}
- Thumbnail Concept (optional): {THUMBNAIL*CONCEPT_OR*<none>}
- Generated Hooks:
  {HOOKS_LIST}

</input_context>

<selection_criteria>

- Hook must strongly grab attention in first 3–8 seconds.
- Complement the thumbnail/title; avoid redundancy.
- Must be easy to understand when spoken aloud.
- Should create curiosity without spoiling the answer.
- Prefer hooks tagged with benefit_forward or myth_bust, unless another tag is clearly stronger for this topic.

</selection_criteria>

<output_format>
<top_hooks count="3">

1. [Hook text] — reason: [...]
2. [Hook text] — reason: [...]
3. [Hook text] — reason: [...]

</top_hooks>

<final_choice>
[Single chosen hook text to be used in the Draft]
</final_choice>
</output_format>

<instructions>
- Evaluate every hook based on criteria and tags.
- Give short but clear reasons in <top_hooks>.
- Final choice must be from the top 3.
- Keep all reasoning concise.
</instructions>
