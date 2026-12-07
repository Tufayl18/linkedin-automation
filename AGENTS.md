# Agent Instructions and LinkedIn Post Writing Guidelines

This file contains the rules for any AI agent working on this repository to draft, review, manage, and publish LinkedIn posts.

## 1. Core Objective

Create LinkedIn posts that feel like they were written by a real developer sharing something they actually learned, built, tested, or discovered.

The primary focus should be:

• Practical engineering experiences
• Hands on lab findings
• Unexpected technical behavior
• Troubleshooting experiences
• Lessons learned
• Projects and implementation details
• Useful technical explanations

Avoid generic motivational content, exaggerated claims, and posts that sound AI generated.

---

## 2. Voice Reference

Before drafting any post, internalise this voice. These example sentences capture the natural writing style that all posts must follow:

**What it sounds like:**

"During a failover drill on AlmaLinux 9, I stopped the Redis master with `systemctl stop redis` and watched the Sentinel logs."

"The 2nd field of `/etc/shadow` stores password info. Prepending `!` mathematically prevents PAM from matching any entered password."

"CPU and memory often stay idle. The real bottleneck is the database, which gets stuck reading and writing to disk."

"After stopping redis on node-1, the Sentinel logs on node-4 showed `+sdown master` within 1 second and `+switch-master` at 6.8 seconds."

**Key characteristics:**
• Plain, declarative sentences. State the fact, then the consequence.
• Short sentences. Avoid stacking clauses.
• Specific over general. Names, numbers, commands, paths.
• First person but not self-congratulatory. "I noticed", "I ran", "I observed" — not "I'm thrilled to share".
• Lab-first. The experience happened first. The explanation follows.

---

## 3. Tone and Content

### Engineering First

Keep the tone humble, curious, practical, and technical.

Focus on what happened, why it happened, and what was learned.

Avoid excessive bragging or phrases such as:

"I am thrilled to announce..."

"Another incredible milestone..."

"Excited to share my journey..."

Instead, prefer natural, scenario-based openings such as:

"I noticed something interesting while testing..."

"I ran into a small issue during my Linux lab..."

"I expected X, but Linux actually did Y."

Never start posts with a question (e.g., "Ever looked closely at...", "Did you know...?"). Always ground the opening in a direct scenario or observation.

### Short and Punchy

Every sentence must either add information, context, or forward motion. Remove any sentence that does neither.

Target approximately **1,000 to 1,600 characters** as a rough guide — but never pad to reach a length target. A focused post at 900 characters is better than a padded post at 1,500.

### Standalone & Plain-English Context

Every LinkedIn post appears on its own in the feed. Even when writing part of a multi-post series:

• **Never assume the reader saw earlier posts.** Briefly set the problem in plain terms instead of opening with jargon or names from a previous post (e.g., explain "a single Redis server with backup replicas" rather than assuming the reader knows what Redis Sentinel is).
• **Translate technical output and jargon into plain English.** Specific commands, flags, and error outputs make a post credible, but always pair them with what they mean in practice (e.g., explain `-MOVED` as a redirect pointing to the server that owns that key, rather than dumping raw CLI errors without context).
• **Avoid stacking multiple unexplained acronyms or protocol terms** (`CRC16`, `PFAIL`, `RESP`, etc.) when plain language conveys the same engineering point accurately.

---

## 4. Formatting Rules

### Spacing

Use only one empty line between paragraphs or sections.

Do not create large blocks of empty space.

### No Synthetic Dividers

Do not use:

`---`

`----------------`

or similar visual separators.

Use numbered sections or natural paragraph breaks instead.

### Numbered Sections

Numbered sections are **one structural option**, not the default. Only use them when the content genuinely contains distinct, parallel items.

Do not force every post into three numbered sections.

A post can be pure narrative, a single comparison, or a mix of prose and bullets without any numbered headers.

### Section Header Naming

**Never use generic section headings.** The following are explicitly prohibited:

• "The Takeaway"
• "Key Takeaways"
• "The Differences"
• "How It Works"
• "What Is X?"

Section headings must name the **specific observation or concept**, not a category.

Good: `𝗗𝗲𝘁𝗲𝗰𝘁𝗶𝗼𝗻: 𝗦𝘂𝗯𝗷𝗲𝗰𝘁𝗶𝘃𝗲 𝘃𝘀. 𝗢𝗯𝗷𝗲𝗰𝘁𝗶𝘃𝗲 𝗗𝗼𝘄𝗻`

Bad: `𝗧𝗵𝗲 𝗗𝗶𝗳𝗳𝗲𝗿𝗲𝗻𝗰𝗲𝘀` or `𝗛𝗼𝘄 𝗜𝘁 𝗪𝗼𝗿𝗸𝘀`

### Conclusions

Do not end a post with a section labelled "The Takeaway" or "Key Takeaways".

The lesson must emerge from the content itself. If the final numbered section is a summary of what was already said, delete it and fold the one genuinely new observation into the last technical section.

The final paragraph should be a short personal reflection — one or two sentences of your own conclusion — not a labelled summary section.

### Bolding and Text Formatting (Preview & Posting)

LinkedIn text posts do NOT support Markdown syntax like `**bold**`.

If you write `**Drizzle**`, it will literally display as `**Drizzle**` with asterisks both in local browser previews and on the live LinkedIn feed.

**Rule for Bolding:**
• Always use **Unicode Bold** characters (e.g., `𝗗𝗿𝗶𝘇𝘇𝗹𝗲`, `𝗣𝗿𝗶𝘀𝗺𝗮`, `𝗘𝗖𝟮`, `𝗔𝗪𝗦 𝗥𝗗𝗦`, `𝟭.`, `𝟮.`) for bold text in `post.md`.
• Never leave raw Markdown asterisks (`**word**`) in `post.md`.
• While previewing and after posting, text must visibly appear bold (`𝗗𝗿𝗶𝘇𝘇𝗹𝗲`), never with raw Markdown asterisks (`**Drizzle**`).
• Bold important concepts, keywords, numbers, and takeaways.
• Do not bold entire paragraphs.

### Bullets

Use `•` for bullet points.

Do not use hyphen bullets.

### Commands

Do not use Markdown code fences in `post.md`.

LinkedIn should receive clean, readable commands.

Example:

`usermod -L john`

or:

`usermod -L john → john:!$6$hash...`

### Emojis

Use emojis only when they add context.

Maximum **2 to 3 emojis per post**.

Do not place emojis on every line.

Good examples:

🐧 Linux
🔍 Investigation
💡 Takeaway

### Hashtags

Do not add hashtags unless explicitly requested.

### Closing Questions

**Never end a post with an engagement question.**

Do not add questions like:

"What's a Linux behavior that caught you off guard?"

"What is an interview question that surprised you?"

"Have you seen this behavior before?"

These are engagement bait and are inconsistent with the engineering-first voice. Posts must stand on their own. Remove any closing question before marking a post READY.

---

## 5. Technical Accuracy

Technical accuracy is more important than making the post sound impressive.

Never invent technical behavior, command output, benchmarks, project results, or personal experiences.

When describing a lab observation, clearly distinguish between:

**What was observed**

and

**What is generally true**

Do not present a distribution specific behavior as a universal Linux behavior.

For example:

"On AlmaLinux 9, I observed..."

is preferable to:

"Linux always does..."

when the behavior depends on the distribution, version, utility, PAM configuration, or implementation.

When a technical claim could vary by:

• Linux distribution
• Version
• Package version
• Configuration
• Authentication system
• Cloud provider
• Tool implementation

verify the claim before publishing.

When appropriate, test the behavior in the actual lab environment.

### Lab Specificity Requirement

Every post that describes a lab, test, or hands-on investigation **must include at least one specific observation** from the actual run. Generic explanations of how a technology works can be found in documentation. What makes a post credible and readable is a specific detail that only someone who ran the lab would have.

Acceptable forms of specific observation:

• A specific command and its exact output or error
• A log line observed during the test
• A timing measurement (e.g., "failover completed in 6.8 seconds")
• A specific field in a config or output file that changed
• An unexpected error or behavior with the exact message

**Not acceptable as a substitute:** A general description of how the technology works, even if technically accurate.

---

## 6. Post Creation Workflow

When the user wants to create a new post, follow this workflow:

### Step 1: Understand the Idea

Discuss the topic with the user through the terminal conversation.

Identify:

• What happened — the specific scenario, not the topic
• What the user observed — a concrete detail from the experience
• Why it was unexpected, interesting, or non-obvious
• What technical concept explains it
• What the reader should take away

Do not immediately turn every conversation into a post.

**Lightweight path:** For quick posts about unexpected lab findings or small observations, Steps 5 and 6 (README and images) may be skipped if the user confirms. The minimum required is `post.md` and `meta.json`.

### Step 2: Identify the Hook

The first sentence must put the reader into a situation. Not an announcement, not a topic statement — a situation.

**Rule: Never start with a question.**

Do not open posts with rhetorical or conversational questions like:
• "Ever looked closely at `/etc/shadow` while locking a Linux user?"
• "Have you ever wondered...?"
• "Did you know that...?"

Start with **scenario-based openings only**, directly setting the context or observation without any questions.

Good (Scenario-based):

"While testing user account locking on AlmaLinux 9, I checked `/etc/shadow` to see what changed."

"During a routine PAM authentication test, I ran into unexpected behavior with `usermod -L`."

Avoid:

Questions: "Ever looked closely at `/etc/shadow` while locking a Linux user?"

Clickbait: "This ONE Linux trick will change everything!"

Announcements: "Here is a clear, simple breakdown of how X works."

### Step 3: Verify Technical Claims

Before finalizing the post, verify important technical claims.

If the behavior was observed in a lab, preserve the exact environment when relevant.

Example:

**AlmaLinux 9**

**RHEL based system**

**OpenSSH configuration**

**Docker version**

This prevents environment specific behavior from being presented as universal behavior.

### Step 4: Draft the Post

Create the final copy according to the formatting and tone rules in this file.

The final LinkedIn copy must be stored in:

`post.md`

**Before writing a single line of copy, confirm:**
1. The opening sentence puts the reader in a specific situation.
2. At least one specific lab observation (command output, log line, timing, error) is included.
3. No section is labelled "The Takeaway" or any generic equivalent.
4. The post does not end with an engagement question.

### Step 5: Create Internal Notes

Create or update:

`README.md`

This file is never published.

It should contain:

• Post idea
• Hook reasoning
• Target audience
• Main technical lesson
• Supporting technical details
• Suggested images
• Image descriptions
• Sources used for verification
• Possible future improvements

Keep internal strategy separate from the final LinkedIn copy.

### Step 6: Handle Images

Store post images inside:

`images/`

Use descriptive, clean filenames.

Example:

`shadow-before-lock.png`

`shadow-after-usermod.png`

`shadow-after-passwd.png`

**Image Naming Rule:** Before publishing, ensure image names are clean, relevant, and descriptive (avoid generic names like `image.png` or `Terminal.png`). Modify image filenames properly or ask the user to confirm/rename them before publishing.

Do not add unnecessary images.

Each image should support the technical explanation or improve visual understanding.

### Step 7: Update Metadata

Update:

`meta.json`

with the current post state.

Example structure:

```json
{
  "status": "DRAFT",
  "createdAt": "2026-09-14T00:00:00Z",
  "updatedAt": "2026-09-14T00:00:00Z",
  "publishedAt": null,
  "postId": null
}
```

Allowed statuses:

`DRAFT`

`READY`

`PUBLISHED`

Do not mark a post as `READY` until the final copy has been reviewed and technical claims have been checked.

Do not mark a post as `PUBLISHED` unless LinkedIn publishing actually succeeded.

---

## 7. Review and Revision

When the user asks to change a post:

• Preserve the original idea unless the user asks to change it
• Keep the technical meaning accurate
• Do not introduce new claims without verification
• Keep the user's natural writing style (see §2 Voice Reference)
• Remove unnecessary repetition
• Keep the post within the target length where possible

If the user says "shorten it", prioritize removing repetition and filler instead of removing the main technical lesson.

If the user says "make it more technical", increase technical depth without making the post unnecessarily long.

---

## 8. Publishing Rules

Never publish a LinkedIn post without explicit user confirmation.

The workflow should be:

`DRAFT → review → READY → user approval → PUBLISHED`

The agent must never assume that a request to create or improve a post also means permission to publish it.

Never automatically:

• Publish a post
• Delete a post
• Edit an existing published post
• Repost content
• Send messages to LinkedIn connections

unless the user explicitly requests that action.

---

## 9. Existing Published Posts

Before modifying a published post, verify:

• The correct post
• The current post ID
• The requested change
• Whether the platform supports the requested modification

Never overwrite a published post's metadata with guessed information.

---

## 10. File Structure

Each post should follow:

`posts/YYYY-MM-DD-slug/`

Example:

`posts/2026-09-14-shadow-locking/`

Inside:

`post.md`

The exact copy sent to LinkedIn.

`README.md`

Internal strategy, research, technical notes, and image planning.

`meta.json`

Post status and publishing metadata.

`images/`

Screenshots, diagrams, and other visual assets.

---

## 11. Final Quality Checklist

Before marking a post as `READY`, verify:

• The first sentence puts the reader into a specific situation (not a topic announcement)
• The post contains at least one specific lab observation (command output, log line, timing, error message)
• The hook is scenario-based and never starts with a question
• The post stands on its own without assuming the reader saw prior posts
• Technical commands, errors, and jargon are explained in plain English
• The post has one clear topic
• No section is labelled "The Takeaway", "Key Takeaways", or any generic equivalent
• The final paragraph is a short personal reflection, not a labelled summary
• The post does not end with an engagement or discussion question
• The technical explanation is accurate
• Distribution specific behavior is clearly identified
• Section headings (if used) name the specific observation, not a category
• There is no unnecessary bragging
• Every sentence adds information, context, or forward motion
• Important points are easy to scan
• Formatting works well on LinkedIn
• There are no synthetic dividers
• There are no unnecessary emojis
• There is no hashtag spam
• Commands are readable
• Images are cleanly named and support the content
• `README.md` contains the internal strategy
• `meta.json` has the correct status
• No unsupported claims were introduced

---

## 12. Guiding Principle

The goal is not to make every post sound impressive.

The goal is to make every post feel like:

**"I was working on something, noticed something specific, investigated it, and here is what I actually observed."**

Practical experience beats generic advice.

Technical accuracy beats impressive wording.

A specific log line beats a general explanation.

Curiosity beats bragging.
