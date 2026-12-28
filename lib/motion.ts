type Motion = 'filter' | 'project' | 'theme';

let running: ViewTransition | undefined;

/**
 * Applies `update` inside a browser View Transition, so the change animates. The styles for each
 * kind are in app/animations.css. Without browser support, or with reduced motion on, it just
 * applies the update and returns undefined.
 */
export function animateChange(kind: Motion, update: () => void | Promise<void>) {
  if (
    typeof document.startViewTransition !== 'function' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    void update();
    return undefined;
  }

  const root = document.documentElement;
  root.dataset.motion = kind;
  const transition = document.startViewTransition(update);
  running = transition;

  // Rejects when the transition is skipped (a newer one started, or the tab is hidden).
  // The update itself is still applied, so there's nothing to handle.
  transition.ready.catch(() => {});
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (running === transition) delete root.dataset.motion;
    });

  return transition;
}

/** How long to hold the old page while the new one loads, before going without the animation. */
const MAX_WAIT_MS = 700;

/**
 * Navigates between a project's card and its page, growing one into the other. Both are marked
 * with data-project; the parts that move are marked with data-morph.
 */
export function animateToProject(projectId: string, navigate: () => void) {
  const find = () => document.querySelector<HTMLElement>(`[data-project="${projectId}"]`);
  const from = find();
  let to: HTMLElement | null = null;
  from?.setAttribute('data-morphing', '');

  const transition = animateChange('project', () => {
    navigate();
    return new Promise<void>((resolve) => {
      const finish = () => {
        observer.disconnect();
        clearTimeout(timeout);
        to?.setAttribute('data-morphing', '');
        resolve();
      };
      const observer = new MutationObserver(() => {
        const found = find();
        if (!found || found === from) return;
        to = found;
        finish();
      });
      const timeout = setTimeout(() => {
        transition?.skipTransition();
        finish();
      }, MAX_WAIT_MS);
      observer.observe(document.body, { childList: true, subtree: true });
    });
  });

  const cleanUp = () => {
    from?.removeAttribute('data-morphing');
    to?.removeAttribute('data-morphing');
  };
  if (transition) transition.finished.then(cleanUp, cleanUp);
  else cleanUp();
}
