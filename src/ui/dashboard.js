export function createDashboard(hudContainer, handlers) {
  hudContainer.innerHTML = `
    <header class="hud-topbar">
      <div class="brand-block">
        <div class="brand-badge">R3D</div>
        <div>
          <div class="brand-title">RecyPlant 3D</div>
          <div class="brand-sub">Industrial Waste Recycling Plant Simulator</div>
        </div>
      </div>

      <div class="kpi-strip">
        <div class="kpi-pill">
          <div class="kpi-label">Sampah Masuk</div>
          <div class="kpi-value" id="stat-incoming">0</div>
        </div>
        <div class="kpi-pill kpi-plastic">
          <div class="kpi-label">Plastik</div>
          <div class="kpi-value" id="stat-plastic">0</div>
        </div>
        <div class="kpi-pill kpi-metal">
          <div class="kpi-label">Logam</div>
          <div class="kpi-value" id="stat-metal">0</div>
        </div>
        <div class="kpi-pill kpi-paper">
          <div class="kpi-label">Kertas</div>
          <div class="kpi-value" id="stat-paper">0</div>
        </div>
        <div class="kpi-pill kpi-total">
          <div class="kpi-label">Total Diproses</div>
          <div class="kpi-value" id="stat-total">0</div>
        </div>
      </div>

      <div class="sim-status-pill" id="sim-status-pill">
        <span class="led-dot" id="sim-led"></span>
        <span id="sim-status-text">RUNNING</span>
      </div>
    </header>

    <div class="hud-main">
      <div class="controls-wrapper" id="controls-wrapper">
        <button
          class="btn controls-reopen-tab"
          id="btn-show-controls"
          type="button"
          aria-label="Tampilkan Panel Kontrol Simulasi"
          aria-expanded="false"
        >
          <span class="tab-chevron">&#9654;</span>
          <span>Kontrol</span>
        </button>

        <aside class="panel-card controls-dock" id="controls-dock">
          <div class="controls-header">
            <span class="controls-header-title">Panel Kontrol</span>
            <button
              class="btn-panel-toggle"
              id="btn-hide-controls"
              type="button"
              aria-label="Sembunyikan Panel Kontrol Simulasi"
              aria-expanded="true"
              title="Sembunyikan panel kontrol"
            >
              <span>&#9664;</span>
              <span>Hide</span>
            </button>
          </div>

          <div>
            <div class="section-title">Kontrol Simulasi</div>
            <div class="btn-grid-2">
              <button class="btn btn-primary" id="btn-start" type="button">Start</button>
              <button class="btn btn-amber" id="btn-pause" type="button">Pause</button>
              <button class="btn" id="btn-resume" type="button">Resume</button>
              <button class="btn btn-danger" id="btn-reset" type="button">Reset</button>
            </div>
          </div>

          <div>
            <div class="section-title">Status &amp; Kontrol Mesin</div>
            <div class="btn-stack">
              <button class="btn btn-toggle" id="btn-conveyor" type="button">
                <span>Conveyor ON/OFF</span>
                <span class="machine-badge" id="badge-conveyor">ON</span>
              </button>
              <button class="btn btn-toggle" id="btn-crusher" type="button">
                <span>Crusher ON/OFF</span>
                <span class="machine-badge" id="badge-crusher">ON</span>
              </button>
              <button class="btn btn-toggle" id="btn-sorter" type="button">
                <span>Sorting Machine ON/OFF</span>
                <span class="machine-badge" id="badge-sorter">ON</span>
              </button>
            </div>
          </div>

          <div>
            <div class="section-title">Input Sampah Manual</div>
            <div class="btn-stack">
              <button class="btn btn-plastic" id="btn-add-plastic" type="button">+ Add Plastic</button>
              <button class="btn btn-metal" id="btn-add-metal" type="button">+ Add Metal</button>
              <button class="btn btn-paper" id="btn-add-paper" type="button">+ Add Paper</button>
            </div>
          </div>

          <div>
            <div class="section-title">Navigasi Kamera</div>
            <div class="btn-stack">
              <button class="btn" id="btn-reset-camera" type="button">Reset Camera</button>
            </div>
          </div>
        </aside>
      </div>

      <div class="right-column inspector-wrapper" id="inspector-wrapper">
        <button
          class="btn inspector-reopen-tab"
          id="btn-show-inspector"
          type="button"
          aria-label="Tampilkan Keterangan Objek"
          aria-expanded="false"
        >
          <span class="tab-chevron">&#9664;</span>
          <span>Info Objek</span>
        </button>

        <aside class="panel-card inspector-dock" id="inspector-card">
          <div class="controls-header">
            <span class="controls-header-title">Inspeksi Objek 3D</span>
            <button
              class="btn-panel-toggle"
              id="btn-hide-inspector"
              type="button"
              aria-label="Sembunyikan Keterangan Objek"
              aria-expanded="true"
              title="Sembunyikan keterangan objek"
            >
              <span>&#9654;</span>
              <span>Hide</span>
            </button>
          </div>
          <div id="inspector-body">
            <div class="inspector-title">Siap Inspeksi</div>
            <p class="hint-bar">
              Klik mesin, conveyor, kontainer, rambu K3, atau sampah pada jalur 3D untuk melihat spesifikasi teknis. Gunakan drag mouse untuk orbit, scroll untuk zoom, dan klik kanan untuk menggeser.
            </p>
          </div>
        </aside>
      </div>
    </div>
  `;

  const elIncoming = hudContainer.querySelector('#stat-incoming');
  const elPlastic = hudContainer.querySelector('#stat-plastic');
  const elMetal = hudContainer.querySelector('#stat-metal');
  const elPaper = hudContainer.querySelector('#stat-paper');
  const elTotal = hudContainer.querySelector('#stat-total');

  const elSimLed = hudContainer.querySelector('#sim-led');
  const elSimText = hudContainer.querySelector('#sim-status-text');

  const badgeConveyor = hudContainer.querySelector('#badge-conveyor');
  const badgeCrusher = hudContainer.querySelector('#badge-crusher');
  const badgeSorter = hudContainer.querySelector('#badge-sorter');
  const inspectorBody = hudContainer.querySelector('#inspector-body');

  hudContainer.querySelector('#btn-start').addEventListener('click', handlers.onStart);
  hudContainer.querySelector('#btn-pause').addEventListener('click', handlers.onPause);
  hudContainer.querySelector('#btn-resume').addEventListener('click', handlers.onResume);
  hudContainer.querySelector('#btn-reset').addEventListener('click', handlers.onReset);

  hudContainer.querySelector('#btn-conveyor').addEventListener('click', handlers.onToggleConveyor);
  hudContainer.querySelector('#btn-crusher').addEventListener('click', handlers.onToggleCrusher);
  hudContainer.querySelector('#btn-sorter').addEventListener('click', handlers.onToggleSorter);

  hudContainer.querySelector('#btn-add-plastic').addEventListener('click', () => handlers.onAddWaste('plastic'));
  hudContainer.querySelector('#btn-add-metal').addEventListener('click', () => handlers.onAddWaste('metal'));
  hudContainer.querySelector('#btn-add-paper').addEventListener('click', () => handlers.onAddWaste('paper'));

  hudContainer.querySelector('#btn-reset-camera').addEventListener('click', handlers.onResetCamera);

  const controlsWrapper = hudContainer.querySelector('#controls-wrapper');
  const btnHideControls = hudContainer.querySelector('#btn-hide-controls');
  const btnShowControls = hudContainer.querySelector('#btn-show-controls');
  const inspectorWrapper = hudContainer.querySelector('#inspector-wrapper');
  const btnHideInspector = hudContainer.querySelector('#btn-hide-inspector');
  const btnShowInspector = hudContainer.querySelector('#btn-show-inspector');

  const setControlsVisible = (visible) => {
    controlsWrapper.classList.toggle('is-collapsed', !visible);
    btnHideControls.setAttribute('aria-expanded', String(visible));
    btnShowControls.setAttribute('aria-expanded', String(visible));
  };

  btnHideControls.addEventListener('click', () => setControlsVisible(false));
  btnShowControls.addEventListener('click', () => setControlsVisible(true));

  const setInspectorVisible = (visible) => {
    inspectorWrapper.classList.toggle('is-collapsed', !visible);
    btnHideInspector.setAttribute('aria-expanded', String(visible));
    btnShowInspector.setAttribute('aria-expanded', String(visible));
  };

  btnHideInspector.addEventListener('click', () => setInspectorVisible(false));
  btnShowInspector.addEventListener('click', () => setInspectorVisible(true));

  function setBadge(el, isOn) {
    el.textContent = isOn ? 'ON' : 'OFF';
    el.classList.toggle('off', !isOn);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  return {
    updateState({ simState, conveyorOn, crusherOn, sorterOn, stats }) {
      elIncoming.textContent = stats.incoming;
      elPlastic.textContent = stats.plastic;
      elMetal.textContent = stats.metal;
      elPaper.textContent = stats.paper;
      elTotal.textContent = stats.total;

      elSimText.textContent = simState;
      elSimLed.className = 'led-dot';
      if (simState === 'PAUSED') elSimLed.classList.add('paused');
      if (simState === 'IDLE') elSimLed.classList.add('idle');

      setBadge(badgeConveyor, conveyorOn);
      setBadge(badgeCrusher, crusherOn);
      setBadge(badgeSorter, sorterOn);
    },
    showSelectedObject(info) {
      if (!info) {
        inspectorBody.innerHTML = `
          <div class="inspector-title">Siap Inspeksi</div>
          <p class="hint-bar">
            Klik mesin, conveyor, kontainer, rambu K3, atau sampah pada jalur 3D untuk melihat spesifikasi teknis. Gunakan drag mouse untuk orbit, scroll untuk zoom, dan klik kanan untuk menggeser.
          </p>
        `;
        return;
      }

      const specsHtml = Object.entries(info.specs || {})
        .map(
          ([k, v]) => `
            <div class="spec-row">
              <span class="spec-key">${escapeHtml(k)}</span>
              <span class="spec-val">${escapeHtml(v)}</span>
            </div>
          `
        )
        .join('');

      inspectorBody.innerHTML = `
        <div class="inspector-title">${escapeHtml(info.name)}</div>
        <div class="inspector-cat">${escapeHtml(info.category)}</div>
        <p class="inspector-desc">${escapeHtml(info.description)}</p>
        <div class="specs-list">${specsHtml}</div>
      `;
    }
  };
}
