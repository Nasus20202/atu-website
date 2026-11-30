<script lang="ts">
  import { groupByLicense, PACKAGES_URL, type ThirdPartyPackage } from '#lib/licenses/packages.js';

  const year = new Date().getFullYear();
  const SOURCE_URL = 'https://github.com/nasus20202/atu-website';

  let packages: ThirdPartyPackage[] | undefined = $state();
  let loading = $state(false);
  let loadFailed = $state(false);
  const licenseGroups = $derived(packages ? groupByLicense(packages) : []);

  // Matches the panel transition in the styles below.
  const TRANSITION_MS = 300;

  let dialog: HTMLDialogElement | undefined = $state();
  let visible = $state(false);
  let closeTimer: ReturnType<typeof setTimeout> | undefined;

  // The list is only fetched when the reader opens the dialog, and then only once.
  async function loadPackages() {
    if (packages || loading) return;
    loading = true;
    loadFailed = false;
    try {
      const response = await fetch(PACKAGES_URL);
      if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
      packages = await response.json();
    } catch {
      loadFailed = true;
    } finally {
      loading = false;
    }
  }

  function openDialog() {
    clearTimeout(closeTimer);
    dialog?.showModal();
    // Next frame, so the panel transitions in from its hidden state.
    requestAnimationFrame(() => {
      visible = true;
    });
    void loadPackages();
  }

  function closeDialog() {
    visible = false;
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => dialog?.close(), TRANSITION_MS);
  }

  // Escape would close the dialog at once, so route it through the fade-out.
  function handleCancel(event: Event) {
    event.preventDefault();
    closeDialog();
  }

  // The dialog element spans the whole viewport as its backdrop, so a click
  // that lands on the element itself (not on its content) closes it.
  function handleDialogClick(event: MouseEvent) {
    if (event.target === dialog) closeDialog();
  }
</script>

<button type="button" class="copyright" aria-haspopup="dialog" onclick={openDialog}>
  ATU Nieruchomości &copy; {year}
</button>

<dialog
  bind:this={dialog}
  class="license-dialog"
  aria-labelledby="license-dialog-title"
  onclick={handleDialogClick}
  oncancel={handleCancel}
  onclose={() => (visible = false)}
>
  <div class="license-panel" class:panel-in={visible}>
    <div class="license-body">
      <h2 id="license-dialog-title">Licencje i prawa autorskie</h2>

      <p>
        Kod źródłowy strony © {year} Krzysztof Nasuta. Program jest udostępniony na licencji GNU Affero
        General Public License v3.0 (AGPL-3.0).
      </p>
      <p>
        <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer">Kod źródłowy</a>
      </p>

      <h3>Czcionki</h3>
      <p>
        Inter: Copyright 2016 The Inter Project Authors. Raleway: Copyright 2010 The Raleway Project
        Authors. Obie czcionki są udostępnione na licencji SIL Open Font License, Version 1.1.
      </p>

      <h3>Biblioteki innych autorów{packages ? ` (${packages.length})` : ''}</h3>
      <p>
        Lista obejmuje wszystkie pakiety zainstalowane podczas budowania strony, także narzędzia
        programistyczne.
      </p>
      {#if loading}
        <p class="muted">Wczytywanie listy pakietów…</p>
      {/if}
      {#if loadFailed}
        <p role="alert">
          Nie udało się wczytać listy pakietów. Odśwież stronę, aby spróbować ponownie.
        </p>
      {/if}
      {#each licenseGroups as [license, items] (license)}
        <details class="license-group">
          <summary>{license} <span class="muted">({items.length})</span></summary>
          <ul>
            {#each items as pkg (pkg.name + '@' + pkg.version)}
              <li>
                <span class="pkg-name">{pkg.name}</span>
                <span class="muted">{pkg.version}</span>
                {#if pkg.author}<span class="muted"> · {pkg.author}</span>{/if}
                {#if pkg.homepage}
                  —
                  <a href={pkg.homepage} target="_blank" rel="noopener noreferrer">strona</a>
                {/if}
              </li>
            {/each}
          </ul>
        </details>
      {/each}

      <div class="license-actions">
        <button type="button" onclick={closeDialog}>Zamknij</button>
      </div>
    </div>
  </div>
</dialog>

<style>
  .copyright {
    color: var(--color-text-muted);
    font: inherit;
    background: none;
    border: 0;
    padding: 0.25rem 0.5rem;
    cursor: pointer;
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .copyright:hover,
  .copyright:focus-visible {
    color: var(--color-primary);
  }

  /* Full-viewport transparent overlay, so backdrop clicks hit the dialog element. */
  .license-dialog {
    /* The contact section centres its text; the dialog needs to read left to right. */
    text-align: left;
    background: transparent;
    border: 0;
    padding: 0;
    position: fixed;
    inset: 0;
    width: 100dvw;
    height: 100dvh;
    max-width: 100dvw;
    max-height: 100dvh;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .license-dialog:not([open]) {
    display: none;
  }
  .license-panel {
    background: var(--color-surface);
    color: var(--color-text);
    border: 1px solid var(--color-card-border);
    border-radius: 0.75rem;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
    width: min(32rem, calc(100vw - 2rem));
    max-height: 85dvh;
    overflow-y: auto;
    scrollbar-width: thin;
    transform: translateY(24px) scale(0.97);
    opacity: 0;
    transition:
      transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1),
      opacity 0.25s ease;
  }
  .panel-in {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
  .license-group {
    border: 1px solid var(--color-card-border);
    border-radius: 0.5rem;
    padding: 0.5rem 0.75rem;
    margin-bottom: 0.5rem;
  }
  .license-group summary {
    cursor: pointer;
    font-weight: 500;
  }
  /* The grid row grows from 0fr to 1fr, which animates to the natural height of the
     list. Browsers without ::details-content open the group at once. */
  .license-group::details-content {
    display: grid;
    grid-template-rows: 0fr;
    transition:
      grid-template-rows 0.3s ease,
      content-visibility 0.3s allow-discrete;
  }
  .license-group[open]::details-content {
    grid-template-rows: 1fr;
  }
  .license-group ul {
    min-height: 0;
    overflow: hidden;
    padding-left: 0;
    list-style: none;
  }
  /* Spacing sits inside the list, so that it collapses together with the row. */
  .license-group li:first-child {
    padding-top: 0.5rem;
  }
  .license-group li {
    margin-bottom: 0.4rem;
    font-size: 0.8125rem;
  }
  .pkg-name {
    font-weight: 500;
  }
  .muted {
    color: var(--color-text-muted);
  }
  .license-dialog::backdrop {
    background: var(--color-dialog-backdrop);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }

  .license-body {
    padding: 1.5rem;
    font-size: 0.875rem;
    line-height: 1.6;
  }
  .license-body h2 {
    color: var(--color-heading);
    font-size: 1.125rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
  }
  .license-body h3 {
    color: var(--color-heading);
    font-weight: 600;
    margin-top: 1rem;
    margin-bottom: 0.25rem;
  }
  .license-body p {
    margin-bottom: 0.5rem;
  }
  .license-body a {
    color: var(--color-link);
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .license-body a:hover {
    color: var(--color-link-hover);
  }

  .license-actions {
    display: flex;
    justify-content: flex-end;
    margin-top: 1rem;
  }
  .license-actions button {
    color: var(--color-primary);
    font: inherit;
    background: none;
    border: 1px solid var(--color-card-border);
    border-radius: 0.5rem;
    padding: 0.4rem 0.9rem;
    cursor: pointer;
  }
  .license-actions button:hover,
  .license-actions button:focus-visible {
    border-color: var(--color-primary);
  }
</style>
