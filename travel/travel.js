/* ==========================================================================
   /travel Map Loader — Backed by ./places.json
   Shows the Under Construction state when places[] is empty, and
   automatically plots accurate equirectangular pins + tooltips once entries
   are added to travel/places.json.
   ========================================================================== */

(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const mapStage = document.getElementById('map-stage');
  const pinsLayer = document.getElementById('travel-pins-layer');
  const reticlesLayer = document.getElementById('travel-reticles');
  const overlayEl = document.getElementById('map-overlay');
  const statusPill = document.getElementById('travel-status-pill');
  const statusText = document.getElementById('travel-status-text');
  const mapMetaCount = document.getElementById('map-meta-count');
  const tooltipEl = document.getElementById('map-tooltip');
  const placesSection = document.getElementById('places-list-section');
  const placesGrid = document.getElementById('places-grid');

  function projectEquirectangular(lat, lng) {
    const clampedLat = Math.max(-85, Math.min(85, Number(lat)));
    const clampedLng = Math.max(-180, Math.min(180, Number(lng)));
    return {
      x: ((clampedLng + 180) / 360) * 1000,
      y: ((90 - clampedLat) / 180) * 500,
    };
  }

  function showTooltip(place, eventOrTarget) {
    if (!tooltipEl || !mapStage) return;
    tooltipEl.textContent = '';

    const title = document.createElement('div');
    title.className = 'tooltip-title';
    title.textContent = place.name;

    const meta = document.createElement('div');
    meta.className = 'tooltip-meta';
    meta.textContent = [place.country, place.year].filter(Boolean).join(' · ');

    tooltipEl.appendChild(title);
    if (meta.textContent) tooltipEl.appendChild(meta);

    if (place.note) {
      const note = document.createElement('p');
      note.className = 'tooltip-note';
      note.textContent = place.note;
      tooltipEl.appendChild(note);
    }

    tooltipEl.hidden = false;

    const stageRect = mapStage.getBoundingClientRect();
    let clientX;
    let clientY;

    if (eventOrTarget && typeof eventOrTarget.clientX === 'number') {
      clientX = eventOrTarget.clientX;
      clientY = eventOrTarget.clientY;
    } else if (eventOrTarget && typeof eventOrTarget.getBoundingClientRect === 'function') {
      const r = eventOrTarget.getBoundingClientRect();
      clientX = r.left + r.width / 2;
      clientY = r.top;
    } else {
      return;
    }

    const relX = clientX - stageRect.left;
    const relY = clientY - stageRect.top;
    const tipW = tooltipEl.offsetWidth || 220;
    const tipH = tooltipEl.offsetHeight || 72;

    const left = Math.max(10, Math.min(stageRect.width - tipW - 10, relX - tipW / 2));
    const top = relY - tipH - 14 > 8 ? relY - tipH - 14 : relY + 16;

    tooltipEl.style.left = `${Math.round(left)}px`;
    tooltipEl.style.top = `${Math.round(top)}px`;
  }

  function hideTooltip() {
    if (tooltipEl) tooltipEl.hidden = true;
  }

  function renderPlaces(places) {
    if (!pinsLayer || !places.length) return;

    if (overlayEl) overlayEl.hidden = true;
    if (reticlesLayer) reticlesLayer.setAttribute('display', 'none');

    if (statusPill) statusPill.classList.add('is-live');
    if (statusText) {
      statusText.textContent = `${places.length} ${places.length === 1 ? 'PLACE' : 'PLACES'} MAPPED`;
    }
    if (mapMetaCount) {
      mapMetaCount.textContent = `PINS: ${places.length} · PROJECTION: EQUIRECTANGULAR`;
    }

    pinsLayer.textContent = '';
    if (placesGrid) placesGrid.textContent = '';

    places.forEach((place) => {
      if (typeof place.lat !== 'number' || typeof place.lng !== 'number') return;
      const { x, y } = projectEquirectangular(place.lat, place.lng);

      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('class', 'travel-pin');
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', `${place.name}${place.country ? ', ' + place.country : ''}`);

      const halo = document.createElementNS(SVG_NS, 'circle');
      halo.setAttribute('class', 'travel-pin-halo');
      halo.setAttribute('cx', x.toFixed(1));
      halo.setAttribute('cy', y.toFixed(1));
      halo.setAttribute('r', place.favorite ? '11' : '8');

      const core = document.createElementNS(SVG_NS, 'circle');
      core.setAttribute('class', 'travel-pin-core');
      core.setAttribute('cx', x.toFixed(1));
      core.setAttribute('cy', y.toFixed(1));
      core.setAttribute('r', place.favorite ? '4.8' : '3.8');

      g.appendChild(halo);
      g.appendChild(core);

      g.addEventListener('mouseenter', (ev) => showTooltip(place, ev));
      g.addEventListener('mousemove', (ev) => showTooltip(place, ev));
      g.addEventListener('mouseleave', hideTooltip);
      g.addEventListener('focus', () => showTooltip(place, core));
      g.addEventListener('blur', hideTooltip);
      g.addEventListener('click', (ev) => {
        ev.stopPropagation();
        showTooltip(place, ev);
      });

      pinsLayer.appendChild(g);

      if (placesGrid) {
        const card = document.createElement('article');
        card.className = 'place-card';

        const top = document.createElement('div');
        top.className = 'place-card-top';

        const nameEl = document.createElement('h3');
        nameEl.className = 'place-name';
        nameEl.textContent = place.name;
        top.appendChild(nameEl);

        if (place.year) {
          const yearEl = document.createElement('span');
          yearEl.className = 'place-year';
          yearEl.textContent = place.year;
          top.appendChild(yearEl);
        }

        card.appendChild(top);

        if (place.country || place.region) {
          const locEl = document.createElement('div');
          locEl.className = 'place-country';
          locEl.textContent = [place.country, place.region].filter(Boolean).join(' · ');
          card.appendChild(locEl);
        }

        if (place.note) {
          const noteEl = document.createElement('p');
          noteEl.className = 'place-note';
          noteEl.textContent = place.note;
          card.appendChild(noteEl);
        }

        placesGrid.appendChild(card);
      }
    });

    if (placesSection) placesSection.hidden = false;
  }

  document.addEventListener('click', hideTooltip);

  fetch('./places.json', { cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data && Array.isArray(data.places) && data.places.length > 0) {
        renderPlaces(data.places);
      }
    })
    .catch(() => {
      // Remain cleanly in Under Construction state if unavailable
    });
})();
