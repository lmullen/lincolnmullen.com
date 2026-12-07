// The site uses no Bootstrap JavaScript. Its dialogs are native <dialog>
// elements, opened and closed by buttons with command and commandfor
// attributes, so the browser handles them without script. The two blocks
// below fill gaps in browsers that lack part of that.

// Invoker Commands (command/commandfor). Where a browser lacks them, load the
// polyfill, built as its own file by baseof.html, which passes its URL in
// data-invokers-polyfill on this script's tag.
if (!('commandForElement' in HTMLButtonElement.prototype)) {
  const src = document.currentScript?.dataset.invokersPolyfill;
  if (src) {
    const script = document.createElement('script');
    script.src = src;
    document.head.append(script);
  }
}

// closedby="any" (a click outside closes the dialog). Where a browser lacks
// it (Safari), close on a press and release that both land outside the
// dialog's box. Testing the pointer position rather than event.target matters:
// the dialog itself is the target for clicks on its own padding.
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dialog) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e, dialog)) dialog.close();
    });
  }
}

// Copy-to-clipboard for buttons with data-copy-target (the citation dialog in
// layouts/blog/single.html). The result, "Copied" or "Copy failed", goes in the
// role="status" span after the button, which both shows it and announces it,
// and the icon changes to match. innerText, unlike textContent, keeps the text
// as it is rendered: no stray template whitespace.
const copyTimers = new WeakMap();
let lastCopyMessage = '';

function reportCopy(btn, ok) {
  const status = btn.nextElementSibling?.matches('[role="status"]') ? btn.nextElementSibling : null;
  const icon = btn.querySelector('i');
  clearTimeout(copyTimers.get(btn));
  let message = ok ? 'Copied' : 'Copy failed';
  // VoiceOver skips a message identical to the last one; a no-break space
  // makes it differ without being read aloud.
  if (message === lastCopyMessage) message += ' ';
  lastCopyMessage = message;
  if (icon) icon.className = ok ? 'bi bi-check2' : 'bi bi-exclamation-triangle';
  if (status) {
    status.textContent = '';
    status.classList.toggle('copy-failed', !ok);
    requestAnimationFrame(() => { status.textContent = message; });
  }
  copyTimers.set(btn, setTimeout(() => {
    if (icon) icon.className = 'bi bi-clipboard';
    if (status) status.textContent = '';
  }, 2000));
}

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-copy-target]');
  if (!btn) return;
  const target = document.getElementById(btn.dataset.copyTarget);
  if (!target) return;
  try {
    // Throws where navigator.clipboard is missing (an insecure context) or
    // the browser refuses the write, which lands in the failure path.
    await navigator.clipboard.writeText(target.innerText.trim());
    reportCopy(btn, true);
  } catch {
    reportCopy(btn, false);
  }
});

// Autoplaying videos (layouts/shortcodes/video.html) don't play for readers
// who prefer reduced motion; the controls still let them play one. The videos
// load lazily, below the fold, so this runs before they would start.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const stopAutoplay = (reduce) => {
  if (!reduce) return;
  for (const video of document.querySelectorAll('video[autoplay]')) {
    video.removeAttribute('autoplay');
    video.pause();
  }
};
stopAutoplay(reducedMotion.matches);
reducedMotion.addEventListener('change', (e) => stopAutoplay(e.matches));

// Email signup (layouts/partials/subscribe-modal.html). Submit the form to Kit
// in the background and show Kit's answer in the modal. Kit's endpoint allows
// cross-origin posts and answers JSON with a status of "success",
// "quarantined" (Kit wants a bot check on its own page), or "failed" with error
// messages. If the request itself fails, fall back to a plain form post.
const subscribeForm = document.querySelector('[data-subscribe-form]');
if (subscribeForm) {
  const dialog = document.getElementById('subscribe-dialog');
  const status = dialog.querySelector('[data-subscribe-status]');
  const note = dialog.querySelector('[data-subscribe-note]');
  const button = subscribeForm.querySelector('button[type="submit"]');

  const say = (text, kind) => {
    status.textContent = text;
    status.className = `subscribe-status mt-3 mb-0${kind ? ` text-${kind}` : ''}`;
  };

  subscribeForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = new FormData(subscribeForm);
    body.append('referrer', document.referrer);
    body.append('host', window.location.href);
    button.disabled = true;
    say('Subscribing…');

    let data;
    try {
      const res = await fetch(subscribeForm.action, {
        method: 'POST',
        body,
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error(res.statusText);
      data = await res.json();
    } catch {
      subscribeForm.submit();
      return;
    }

    button.disabled = false;
    if (data.status === 'success') {
      subscribeForm.hidden = true;
      note.hidden = true;
      say('Thanks! Now check your email to confirm your subscription.', 'success');
    } else if (data.status === 'quarantined' && data.url) {
      say('');
      const link = document.createElement('a');
      link.href = data.url;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = 'confirm on Kit’s site';
      status.append('Kit needs to check that you are not a bot. Please ', link, ' to finish subscribing.');
    } else {
      const messages = data.errors?.messages ?? [];
      say(messages[0] || 'Something went wrong. Please try again.', 'danger');
    }
  });

  // Reset the form when the dialog closes, so it starts fresh next time.
  dialog.addEventListener('close', () => {
    subscribeForm.reset();
    subscribeForm.hidden = false;
    note.hidden = false;
    button.disabled = false;
    say('');
  });
}
