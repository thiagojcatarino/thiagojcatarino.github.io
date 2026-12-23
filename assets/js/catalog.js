const localResearchIndex = [
  {
    "id": "mlpd-2019",
    "type": "research_edition",
    "title": "Marcha Lenta para Pés Desbravadores",
    "year": 2019,
    "status": "Artes Cênicas",
    "summary": "Na formação em Artes Cênicas da PUC-Rio, a MARCHA inicia uma investigação sobre corpo negro, utilidade e permanência colonial, tendo a prática artística como ponto de partida.",
    "relations": [
      "mlpd-2022",
      "mlpd-2026"
    ],
    "subtitle": "O corpo em cena"
  },
  {
    "id": "mlpd-2022",
    "type": "research_edition",
    "title": "Marcha Lenta para Pés Desbravadores",
    "year": 2022,
    "period": "2022–2023",
    "status": "Dissertação · PUC-Rio",
    "summary": "A investigação se desdobra no mestrado em Literatura, Cultura e Contemporaneidade da PUC-Rio. Os vissungos, a escrita de vozes negras e a mobilidade urbana aproximam a performance das ciências sociais e da economia.",
    "relations": [
      "mlpd-2019",
      "mlpd-2026"
    ],
    "subtitle": "O corpo como documento",
    "href": "https://www.maxwell.vrac.puc-rio.br/63126/63126.PDF",
    "link_label": "Ler dissertação",
    "aria_label": "Ler a dissertação Marcha Lenta para Pés Desbravadores na PUC-Rio"
  },
  {
    "id": "mlpd-2026",
    "type": "research_edition",
    "title": "Marcha Lenta para Pés Desbravadores",
    "year": 2026,
    "status": "GitHub",
    "summary": "Na graduação em Economia, a pesquisa passa a examinar a implementação municipal da Lei Paulo Gustavo, articulando dados de orçamento público, trabalho, educação e política.",
    "relations": [
      "mlpd-2019",
      "mlpd-2022"
    ],
    "href": "arquivo-digital.html",
    "subtitle": "Cultura como política pública",
    "link_label": "GitHub",
    "aria_label": "Abrir a apresentação do repositório MARCHA",
    "extra_links": [
      {
        "label": "Ler o Caderno 1",
        "href": "publicacoes/marcha-caderno-1.html"
      },
      {
        "label": "Registro na PUC-Rio",
        "href": "https://www.econ.puc-rio.br/monografia/?id=101701&tipo=7"
      }
    ]
  }
];

function renderResearchIndex(items) {
  const index = document.getElementById('edition-list');
  if (!index) return;

  const rows = items.map((item) => {
    const row = document.createElement('article');
    row.className = 'edition-row';
    row.dataset.id = item.id;

    const year = document.createElement('p');
    year.className = 'edition-year';
    year.textContent = item.period || item.year;

    const title = document.createElement('h3');
    title.className = 'edition-title';
    title.textContent = item.title;
    if (item.subtitle) {
      const subtitle = document.createElement('small');
      subtitle.className = 'edition-subtitle';
      subtitle.textContent = item.subtitle;
      title.append(document.createElement('br'), subtitle);
    }

    const description = document.createElement('p');
    description.className = 'edition-description';
    description.textContent = item.summary;

    const meta = document.createElement('p');
    meta.className = 'edition-meta';
    const status = document.createElement(item.href ? 'a' : 'span');
    status.className = item.href ? 'edition-status-link' : 'edition-status';
    status.textContent = item.link_label || item.status;
    if (item.href) {
      status.href = item.href;
      if (item.aria_label) status.setAttribute('aria-label', item.aria_label);
      meta.append(status);
    } else {
      meta.append(status);
    }

    for (const link of item.extra_links || []) {
      const extra = document.createElement('a');
      extra.className = 'text-link';
      extra.href = link.href;
      extra.textContent = link.label + ' ↗';
      meta.append(extra);
    }
    row.append(year, title, description, meta);
    return row;
  });

  index.replaceChildren(...rows);
}

renderResearchIndex(localResearchIndex);

fetch('data/catalog.json')
  .then((response) => {
    if (!response.ok) throw new Error('Catálogo indisponível');
    return response.json();
  })
  .then((catalog) => renderResearchIndex(catalog.items))
  .catch(() => {});
