---
name: new-post
description: Take a blog post (titled or untitled short-form) from wherever it starts to a pull request, covering the page bundle, images, review, tags, description, and social media text. Use when the user asks to create, write, add, publish, review, tag, or finish a blog post or micro post, or to turn an Obsidian note or a draft into a post.
---

# New post

Take a post from its source to a pull request that the user can check on a preview and merge. This one skill covers the whole job: the page bundle, images, review, tags, description, social media text, the build check, and the pull request.

Three rules hold throughout.

- **Every post ends as a pull request.** Never commit or push a post to `main`, wherever it came from and however small it is.
- **The words are the user's.** Fix obvious errors, but do not reword the post, and do not write the description or social media text yourself. The history of edits stays in the conversation with the user and never goes on GitHub.
- **Work straight through.** Do the steps in order without stopping to ask permission for each one. Pause only where a step below says to: for an actual error you cannot resolve, or for text that needs the user's judgment. When you pause, ask everything you have at once, then carry on.

When the user asks for only part of this on a post that already has a branch (for example, "tag this post" or "review this post"), do just that step, on that branch.

## 1. Find the source

Assume that a new post comes from Obsidian. The user will say so when it comes from somewhere else.

- **A note in Obsidian** (the default), in `/Users/lmullen/notes/writing/blog`. That folder is mounted only in the Docker sandbox; if it is absent, say so rather than looking elsewhere. The filename, without `.md`, is the working title, and the user will usually name the note by it. If they don't say which note, ask. The note's `writing-*` fields (`writing-status`, `writing-type`, and so on) belong to Obsidian and do not go into the post. The folder is read-only, and the user manages the notes: never change one, and don't remind the user to update it.
- **A bundle the user put in `content/blog/`.** Usually an untracked directory in the main checkout; `git status --short content/blog` lists it.
- **The prompt.** Text the user types or a file they provide. When the user gives exact wording, use it verbatim.

### Post fields in an Obsidian note

Besides the `writing-*` fields, a note's front matter may hold some of the post's fields, sometimes in a shorter form than the post uses. Carry them into the post's front matter:

- **`title`**: a non-empty title makes a titled post (and overrides the filename as the title). An empty `title: ""` means an untitled post, even if the filename reads like a title.
- **`description`**, **`linkpost`**, **`via`**, **`tags`**, **`image`**, **`crosspost`**: copy them as they are, then check them as in step 4. An empty value means none was given: leave `description` empty, and omit the others.
- **`social` as a single string**: the same text for `bluesky`, `mastodon`, and `linkedin`. `social` written out per platform is used as given; a platform it leaves out gets the text of the others, if it fits.
- **`PERMALINK`** in social text is a placeholder for the post's own permalink, `https://lincolnmullen.com/blog/<slug>/`. Replace it with that, even when the post has a `linkpost`: the user's placeholder takes precedence over the linkpost rule in step 6. Count characters after the replacement.
- **`writing-type`** hints at the kind of post (`blog post`, `link post`) but sets nothing by itself; a link post is one with `linkpost` set.

If a field's meaning is unclear (an unfamiliar name or short form), pause and ask, then add the answer to this list.

Read the whole source before going on. If the source is plainly unfinished (an outline, a stub of a sentence or two under a long-form title, notes to self, `TODO` markers), pause and ask whether to go ahead.

## 2. Branch

Follow the Git and GitHub rules (the lmullen-agent kit), with the exceptions for posts in the "Blog posts" part of the "Git and GitHub" section of `CLAUDE.md`: a post gets no issue, no worktree, and no local preview server. If the work turns up a change to the website itself (a template, a style, a shortcode), that is not part of the post: give it its own issue, worktree, and pull request.

- Work in the main checkout. Check `git status` first. If the checkout is on another branch, or has uncommitted changes other than the post's own bundle, pause and ask.
- Create the branch from the current `origin/main`: `git fetch origin`, then `git switch --no-track -c new-post-<slug> origin/main`, where `<slug>` is the slug the post is likely to have (step 3).
- Keep the branch name to 41 characters, which leaves 32 for the slug. Cloudflare joins it to the worker's name in a hostname label of at most 63 characters, and makes no branch preview for a longer name. Shorten a long slug in the branch name only, not in the post.

## 3. Build the page bundle

Do not run `./new-post.sh`; it is the user's own tool and ends by opening VS Code. Create the bundle by hand, using `archetypes/blog/index.md` as the model for the front matter.

- **Untitled post**: the directory and `slug` are the timestamp, `YYYY-MM-DD-HH-MM-SS`. Omit the `title` field entirely; do not leave it as `""`.
- **Titled post**: the directory is `YYYY-MM-DD-<slug>`, where the slug is the lowercased, hyphenated title with punctuation removed.
- `date` is the current time: ISO 8601 with the UTC offset, e.g. `'2026-10-25T09:01:22-04:00'`, in America/New_York (`TZ=America/New_York date +%Y-%m-%dT%H:%M:%S%:z`). It is set again before every commit; see step 8.
- Set `draft: false`. The branch preview and the pull request are the draft stage. Mention this in the handoff.
- Remove the archetype's commented-out fields that the post doesn't use.

By source:

- **Existing bundle**: use it where it is, but bring it up to date, since it may have sat for a while: set `date` to now, and rename the directory to match (the timestamp, with the same change to `slug`, for an untitled post; the `YYYY-MM-DD` prefix for a titled one).
- **Obsidian note**: copy the body into a new bundle dated now. Convert Obsidian syntax to what the site uses: `![[image.png]]` embeds become shortcodes (find the image in the vault and copy it into the bundle), and `[[wikilinks]]` become plain text or, if they point at something public, ordinary links. If an embed or link can't be resolved, pause and ask.
- **Prompt**: write the text into a new bundle dated now.

### Images

The user may add an image to the bundle after the post is under way and say where it goes.

- Store each image in the page bundle, with a short, hyphenated filename that conveys the content (e.g. `zelda-paper-map.jpg`), not just a timestamp.
- Set `image:` in the front matter to the filename of the main image, so link previews show it. A post whose body has an image must have this field.
- Use the `image` shortcode, `figure` if the image needs a caption, or `sideimage` for a small illustrative image; never raw Markdown image syntax. Look at the image and write descriptive alt text if the user hasn't.
- Put the body text above the image unless the user says otherwise.

## 4. Review

Check the post, fix what is obviously wrong, and keep a list of what you changed for the handoff.

Proofread properly: read the body sentence by sentence, not in one skim, and look at punctuation (missing commas around parenthetical phrases such as "to be sure" or "of course") as well as spelling. Check every quotation against its source, including familiar ones quoted from memory, and every internal link against the post it points to. If you can't reach a source, say in the handoff which quotation you couldn't check. Never report "no fixes" unless you have done this pass.

**Fix without asking:**

- Spelling errors, typos, doubled words, and plainly broken grammar or punctuation.
- A title not in sentence case. The title rules are in the "Style Guide" section of `CLAUDE.md`.
- Titles of works (books, journals, games, websites, etc.) that are not italicized in the body.
- Front matter: `date` in ISO 8601 with offset; `slug` lowercase letters, digits, and hyphens only, matching the directory; `draft: false`; `tags` a YAML list; `crosspost` with both `url` and `source`; `linkpost` and `via` valid URLs.
- Raw Markdown images converted to shortcodes; `image:` set when the body has an image.

**Do not reword.** Leave the user's sentences, word choices, and structure alone, even where you would write them differently. You may suggest rewordings in the handoff, quoting the sentence and your alternative, but do not apply them without being told to.

**Pause and ask** when:

- a passage is garbled enough that the fix is a guess at what the user meant;
- a fact, name, date, quotation, or link looks wrong (check links that you can);
- an image the post refers to is missing;
- a style question comes up that the rules don't cover (a preferred spelling, a hyphenation). After the user answers, add the rule to the "Style Guide" in `CLAUDE.md`.

For a post of roughly 500 words or more with no `<!--more-->`, suggest a place for one in the handoff rather than adding it.

## 5. Tags

- **Titled post**: choose one to five tags from `tags.md` in this directory, following its judgment calls, and apply them. A general and a specific tag together are fine, and so is leaving a post untagged when nothing fits.
- **Untitled post**: leave untagged, unless the content clearly fits a tag.
- If the post needs a tag that is not in the taxonomy, pause and ask. If the user approves it, add it to `tags.md`.

Use the non-indented list format:

```yaml
tags:
- digital history
- American religious history
```

## 6. Description and social media text

Do not draft this text. The user normally supplies a draft description and one draft social media text. Reuse the social media text as it is for every platform, and adapt it for a platform only when the user gives specific instructions. When something is missing, use this order of preference:

1. **Text the user supplied** for a field, in the source's front matter or in the prompt. Use it as given (with a `PERMALINK` placeholder filled in; see step 1). If they supplied text for one platform only, use it for the others too, as long as it fits.
2. **The description.** If the post has a `description`, the social text for each platform is the description.
3. **The body of a short untitled post**, when the whole body fits within the platform's limit. Use it verbatim (as plain text).
4. **The title.** If the post has a title but no description, the social text is the title.
5. **Nothing to go on** (an untitled post, too long to quote, with no description): ask the user to write the social text, and a description if they want one, then fill in what they give you. Don't hold up the rest of the work for this. Finish through the pull request with the fields empty, ask in the handoff, and push the text to the branch when it comes.

Never write a `description` yourself. Check for one on every post, titled or untitled: link previews and search results show it. If the source has none (or an empty `description: ""`), ask the user for one, together with any other questions, and add it to the branch when it comes. Until then, leave it empty and don't hold up the rest of the work.

Each of `social.bluesky`, `social.mastodon`, and `social.linkedin` is the text, a space, and then a link:

- the post's permalink, `https://lincolnmullen.com/blog/<slug>/`;
- or, when the post has a `linkpost`, that URL instead.

Rules:

- Plain text only: strip Markdown such as italics from the text. No hashtags.
- `bluesky` is at most 300 characters and `mastodon` at most 500, including the link. Do not guess: count with `printf '%s' "<text>" | wc -m`. If the text is too long, do not trim or rephrase it; pause and ask the user for a shorter version.
- If the user says to skip a platform, remove its field, or set it to `""`. A post without text for `bluesky` or `mastodon` is left out of that platform's feed.
- Use double-quoted strings on one line. For multi-paragraph `linkedin` text, use a literal block scalar (`|`).

```yaml
description: "Why narrative visual essays work better than exploratory visualizations."
social:
  bluesky: "Why narrative visual essays work better than exploratory visualizations. https://lincolnmullen.com/blog/example-post/"
  mastodon: "Why narrative visual essays work better than exploratory visualizations. https://lincolnmullen.com/blog/example-post/"
  linkedin: "Why narrative visual essays work better than exploratory visualizations. https://lincolnmullen.com/blog/example-post/"
```

## 7. Build check

Run `./gen-cache.sh` (after `npm ci`, if `node_modules` is missing). It builds the site with the production settings, so it catches template and front matter errors, and it adds the post's image variants to the processed-image cache (`resources/_gen/images`) and removes stale ones. It refuses to run if `hugo` is not the version pinned in `.mise.toml`; see "Processed-image cache" in `CLAUDE.md`.

Don't start a local preview server unless the user asks for one. To confirm that the post renders, build into a scratch directory (`hugo --minify -d <directory>`) and check the post's HTML there: the title or its absence, images, and links. A build failure is an actual error: fix it if the cause is in the post, and otherwise pause and report it.

## 8. Commit, push, and pull request

- **Look for the user's own edits first.** The user edits the post in the same checkout while you work. Before every change and every commit, run `git status` and `git diff`, keep whatever they changed, proofread it as in step 4, and commit it along with your own changes.
- **Update the date before every commit**, the first and every later one: set the post's `date` to the current time, in the format from step 3, so that it is current whenever the post is merged. Change only `date`: leave the directory name and `slug` as they were, so that the permalink, the social media links, and the preview URL stay the same from one commit to the next. If the user has asked for a particular date, keep theirs.
- **Keep the slug in step with the title.** The exception to the rule above: if the title of a post that has not yet been published changes, rename the slug and the directory to match the new title without asking, update the permalink in the social media text, and run `./gen-cache.sh`, since the cache paths include the slug. Leave the branch name alone. Once a post is published, never change its slug.
- Commit the bundle together with the cache changes (`git add -A resources/_gen/images`), plus any change to `tags.md` or `CLAUDE.md` from the steps above.
- Push the branch after every commit, so Cloudflare builds a preview.
- Open the pull request **ready for review, not as a draft**, with `lmullen` as the reviewer. The body says what the post is, in a sentence, and nothing else apart from the attribution lines. Never mention fixes, suggestions, open questions, or anything else about how the post was edited, in the pull request, its comments, or the commit messages.
- Never merge it yourself unless the user asks.

## 9. Handoff

Do not wait for Cloudflare to finish building; the user checks that. Do not paste the full Markdown file into the reply unless the user asks for it. Report:

- the pull request URL, and that merging publishes the post;
- two Cloudflare preview links, worked out from the branch name: the blog homepage, `https://<branch>-lincolnmullen-dot-com.lincoln-07e.workers.dev/blog/`, and the post itself, the same address followed by `<slug>/`;
- every fix you made to the text, quoting the before and after;
- suggestions you did not apply: rewordings, a place for `<!--more-->`;
- any quotation you could not check against its source;
- the tags you chose, or that there are none;
- anything you still need from the user, such as a description or social media text.

After later changes, report only what changed.

## 10. After the merge

When the user says the post is merged, clean up as the Git rules describe, except that there is no worktree to remove. Confirm the merge, and that the checkout has no uncommitted changes and no unpushed commits; then `git switch main`, `git pull --ff-only origin main`, and delete the local branch with `git branch -D`.
