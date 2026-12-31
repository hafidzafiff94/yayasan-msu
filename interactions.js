const drawer = document.getElementById('chapter-index');
const drawerTrigger = document.getElementById('mobile-menu');

if (drawer && drawerTrigger) {
  const syncDrawerState = () => {
    drawerTrigger.setAttribute('aria-expanded', String(drawer.open));
  };

  drawer.addEventListener('toggle', syncDrawerState);
  drawer.addEventListener('close', syncDrawerState);
}

const viewModeToggle = document.getElementById('view-mode-toggle');
const viewportMeta = document.querySelector('meta[name="viewport"]');

if (viewModeToggle && viewportMeta) {
  const mobileViewport = viewportMeta.content;
  const desktopViewport = 'width=1440, minimum-scale=0.1, viewport-fit=cover';

  viewModeToggle.addEventListener('click', () => {
    const desktopMode = viewModeToggle.getAttribute('aria-pressed') !== 'true';
    document.documentElement.classList.toggle('web-version', desktopMode);
    viewportMeta.content = desktopMode ? desktopViewport : mobileViewport;
    viewModeToggle.setAttribute('aria-pressed', String(desktopMode));
    viewModeToggle.setAttribute('aria-label', `Switch to ${desktopMode ? 'mobile' : 'web'} version`);
    viewModeToggle.textContent = desktopMode ? 'Mobile' : 'Web';
  });
}

function connectFilter({ input, select, cards, status, singular, plural }) {
  if (!input || !cards.length || !status) return;

  const update = () => {
    const query = input.value.trim().toLocaleLowerCase();
    const year = select?.value ?? 'all';
    let visible = 0;

    for (const card of cards) {
      const matchesQuery = card.textContent.toLocaleLowerCase().includes(query);
      const cardYear = card.querySelector('time')?.dateTime.slice(0, 4);
      const matchesYear = year === 'all' || cardYear === year;
      card.hidden = !(matchesQuery && matchesYear);
      if (!card.hidden) visible += 1;
    }

    status.textContent = visible === 0
      ? `No matching ${plural} found.`
      : `${visible} ${visible === 1 ? singular : plural} shown.`;
  };

  input.addEventListener('input', update);
  select?.addEventListener('change', update);
  update();
}

connectFilter({
  input: document.getElementById('programme-search'),
  cards: [...document.querySelectorAll('#programme-results > article')],
  status: document.getElementById('programme-count'),
  singular: 'programme',
  plural: 'programmes'
});

connectFilter({
  input: document.getElementById('news-search'),
  select: document.getElementById('news-year'),
  cards: [...document.querySelectorAll('#news-results > article')],
  status: document.getElementById('news-count'),
  singular: 'article',
  plural: 'articles'
});

const donationForm = document.getElementById('donation-form');
const donationPreview = document.getElementById('donation-preview');

if (donationForm && donationPreview) {
  const currency = new Intl.NumberFormat('en-MY', {
    style: 'currency',
    currency: 'MYR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
  const fundField = document.getElementById('fund');
  const amountField = document.getElementById('amount');
  const frequencyField = document.getElementById('frequency');

  const updatePreview = () => {
    const fundName = fundField.selectedOptions[0]?.textContent;
    const amount = Number(amountField.value);

    if (!fundField.value) {
      donationPreview.textContent = 'Select a cause and amount to preview your gift. No payment is processed.';
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      donationPreview.textContent = `Choose an amount for ${fundName}. No payment is processed.`;
      return;
    }

    const frequency = frequencyField.selectedOptions[0]?.textContent.toLowerCase();
    donationPreview.textContent = `${currency.format(amount)} ${frequency} to ${fundName}. Preview only; no payment, receipt, or commitment is created.`;
  };

  donationForm.addEventListener('input', updatePreview);
  donationForm.addEventListener('change', updatePreview);
  donationForm.addEventListener('reset', () => requestAnimationFrame(updatePreview));
  document.addEventListener('click', event => {
    if (event.target.closest('#donation-form .amount-button, a[href="#donate"]')) {
      requestAnimationFrame(updatePreview);
    }
  });
  updatePreview();
}
