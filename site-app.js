(() => {
  "use strict";

  const DEFAULT_SETTINGS = {
    siteName: "PAIR OF DICE DESIGN",
    teamLabel: "FRC TEAM 7426",
    footerText: "PAIR OF DICE ROBOTICS · TEAM 7426",
    theme: {
      accent: "#a32632", accentDark: "#7f1d27", accentLight: "#f8e9eb",
      page: "#ffffff", pageSoft: "#f5f5f4", panel: "#ffffff",
      text: "#202124", muted: "#66686b", line: "#e5e2e0",
      sidebar: "#f7f6f5", header: "#ffffff"
    },
    loading: { enabled: true, logo: "", text: "Loading Pair of Dice Design", background: "#ffffff", accent: "#a32632", minimumDisplayMs: 250 }
  };

  let settings = DEFAULT_SETTINGS;
  let navigation = [];
  let modelCatalog = [];
  let previewCatalog = {models:{}};
  const pageTextCache = new Map();
  function readPageText(filename) {
    if (!pageTextCache.has(filename)) {
      const job = fetch('content/' + filename).then(response => {
        if (!response.ok) throw Error('Page file not found: ' + filename);
        return response.text();
      }).catch(error => {
        pageTextCache.delete(filename);
        throw error;
      });
      pageTextCache.set(filename,job);
    }
    return pageTextCache.get(filename);
  }
  function prefetchPage(key) {
    const meta = pageMap[key];
    if (meta?.file) readPageText(meta.file).catch(() => {});
  }
  let sponsors = [];
  let robots = [];
  let pageMap = {};
  let currentPage = "home";
  let pageRequestId = 0;
  let loaderStartedAt = Date.now();

  const $ = (id) => document.getElementById(id);

  async function readJson(path, fallback) {
    try {
      const response = await fetch(path);
      if (!response.ok) throw new Error(`Could not load ${path} (${response.status})`);
      return await response.json();
    } catch (error) {
      console.warn(error);
      return fallback;
    }
  }

  function flattenNavigation(groups) {
    const map = {};
    (groups || []).forEach(group => {
      (group.items || []).forEach(item => {
        map[item.id] = item;
        (item.children || []).forEach(child => { map[child.id] = child; });
      });
    });
    return map;
  }

  function applySettings() {
    const theme = settings.theme || DEFAULT_SETTINGS.theme;
    const root = document.documentElement;
    Object.entries(theme).forEach(([key, value]) => {
      if (typeof value === "string") root.style.setProperty("--" + key.replace(/[A-Z]/g, m => "-" + m.toLowerCase()), value);
    });

    $("brandName").textContent = settings.siteName || DEFAULT_SETTINGS.siteName;
    $("brandLabel").textContent = settings.teamLabel || DEFAULT_SETTINGS.teamLabel;
    $("footerBrand").textContent = settings.footerText || DEFAULT_SETTINGS.footerText;

    const loading = settings.loading || DEFAULT_SETTINGS.loading;
    if (loading.background) $("siteLoader").style.background = loading.background;
    if (loading.accent) $("siteLoader").style.setProperty("--loader-accent", loading.accent);
    $("loaderText").textContent = loading.text || DEFAULT_SETTINGS.loading.text;
    // Video loading starts immediately in the head-adjacent loader script above.
    if (loading.enabled === false) $("siteLoader").classList.add("loader-disabled");
  }

  function pageLink(item, child = false) {
    const wrapper = document.createElement("div");
    wrapper.className = child ? "nav-child-wrap" : "nav-item-wrap";

    const link = document.createElement("a");
    link.className = child ? "nav-link nav-child" : "nav-link";
    link.href = "?page=" + encodeURIComponent(item.id);
    link.dataset.page = item.id;
    link.textContent = item.label;
    wrapper.appendChild(link);

    return wrapper;
  }

  function buildNavigation() {
    const root = $("navigation");
    root.replaceChildren();

    navigation.forEach(group => {
      const section = document.createElement("section");
      section.className = "nav-group";

      const heading = document.createElement("div");
      heading.className = "nav-group-title";
      heading.textContent = group.label || "PAGES";
      section.appendChild(heading);

      (group.items || []).forEach(item => {
        const itemWrap = document.createElement("div");
        itemWrap.className = "nav-item-wrap";

        const row = document.createElement("div");
        row.className = "nav-parent-row";

        const link = document.createElement("a");
        link.className = "nav-link";
        link.href = "?page=" + encodeURIComponent(item.id);
        link.dataset.page = item.id;
        link.textContent = item.label;
        row.appendChild(link);

        if (item.children && item.children.length) {
          const toggle = document.createElement("button");
          toggle.className = "nav-toggle";
          toggle.type = "button";
          toggle.textContent = "⌄";
          toggle.setAttribute("aria-label", "Show subtabs for " + item.label);
          toggle.setAttribute("aria-expanded", "true");
          row.appendChild(toggle);
          const children = document.createElement("div");
          children.className = "nav-children";
          item.children.forEach(child => children.appendChild(pageLink(child, true)));
          toggle.addEventListener("click", () => {
            const expanded = toggle.getAttribute("aria-expanded") === "true";
            toggle.setAttribute("aria-expanded", String(!expanded));
            children.hidden = expanded;
            toggle.textContent = expanded ? "›" : "⌄";
          });
          itemWrap.append(row, children);
        } else {
          itemWrap.appendChild(row);
        }
        section.appendChild(itemWrap);
      });

      root.appendChild(section);
    });
  }

  function setActiveNavigation(key) {
    document.querySelectorAll("#navigation a[data-page]").forEach(link => {
      const active = link.dataset.page === key;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    const item = pageMap[key] || pageMap.home;
    $("crumb").textContent = (item.title || item.label || "OVERVIEW").toUpperCase();

    document.querySelectorAll(".nav-children").forEach(children => {
      const activeChild = children.querySelector(".active");
      if (activeChild) {
        children.hidden = false;
        const toggle = children.previousElementSibling?.querySelector(".nav-toggle");
        if (toggle) {
          toggle.setAttribute("aria-expanded", "true");
          toggle.textContent = "⌄";
        }
      }
    });
  }

  function safeImagePath(path) {
    if (!path) return "";
    return String(path).replace(/^(\.\.\/)+assets\//, "assets/");
  }

  async function loadPackedModel(model, status) {
    const info = model.packed;
    if (!info || info.compression !== "gzip" || !Array.isArray(info.parts) || !info.parts.length) {
      throw new Error("The model does not have a valid packed manifest.");
    }
    if (typeof DecompressionStream === "undefined") {
      throw new Error("This browser cannot decompress packed GLBs. Use current Chrome or Edge.");
    }
    const total = Number(info.compressedBytes) || 0;
    let read = 0;
    let partIndex = 0;
    // This stream fetches one small part at a time. It avoids downloading every
    // large part into a single compressed ArrayBuffer in browser memory.
    const compressed = new ReadableStream({
      async pull(controller) {
        if (partIndex >= info.parts.length) { controller.close(); return; }
        const part = info.parts[partIndex++];
        const response = await fetch(part, { cache: "force-cache" });
        if (!response.ok) throw new Error("Missing model chunk " + part + " (HTTP " + response.status + "). Upload all parts before publishing.");
        const bytes = new Uint8Array(await response.arrayBuffer());
        read += bytes.byteLength;
        status.textContent = "Downloading assembly… " + (total ? Math.min(99, Math.round(100 * read / total)) + "%" : partIndex + "/" + info.parts.length + " parts");
        controller.enqueue(bytes);
      }
    });
    const decompressed = compressed.pipeThrough(new DecompressionStream("gzip"));
    const blob = await new Response(decompressed).blob();
    if (Number.isFinite(info.bytes) && blob.size !== info.bytes) {
      throw new Error("Downloaded assembly size does not match the catalog. Check that every part is current.");
    }
    status.textContent = "Loading 3D geometry…";
    return URL.createObjectURL(new Blob([blob], { type: "model/gltf-binary" }));
  }

  // Keep the GPU and network responsive when a page contains many CAD viewers.
  // Small assemblies appear automatically as they enter the viewport; large ones
  // stay explicit because a single full robot can exceed 250 MiB.
  const modelLoadQueue = [];
  let activeModelLoads = 0;
  const MODEL_LOAD_CONCURRENCY = 2;
  function queueModelLoad(task) {
    return new Promise((resolve, reject) => {
      modelLoadQueue.push({task, resolve, reject});
      drainModelQueue();
    });
  }
  function drainModelQueue() {
    while (activeModelLoads < MODEL_LOAD_CONCURRENCY && modelLoadQueue.length) {
      const entry = modelLoadQueue.shift();
      activeModelLoads++;
      Promise.resolve().then(entry.task).then(entry.resolve, entry.reject).finally(() => {
        activeModelLoads--;
        drainModelQueue();
      });
    }
  }

  // Camera tours work with existing static GLBs. These are views of the real
  // geometry, not fabricated mechanical motion. Native glTF clips are handled
  // separately whenever a model actually contains animations.
  function cameraTourFor(model) {
    const kind = String(model.id || "").split("-").slice(2).join("-");
    const detail = {
      drivetrain: "Chassis, module placement, and packaging",
      intake: "Intake geometry and mounting arrangement",
      hopper: "Storage and clearance from adjacent mechanisms",
      "feeder-queuer": "Fuel transfer path and internal layout",
      turret: "Rotating assembly and structural support",
      shooter: "Scoring mechanism packaging and flywheel layout",
      climber: "Climbing assembly and envelope",
      elevator: "Elevator structure and moving-stage layout",
      carriage: "Carriage geometry and connections",
      claw: "Manipulator geometry and mounting",
      bumpers: "Bumper construction and frame interfaces"
    };
    const focus = detail[kind] || "Robot architecture and subsystem packaging";
    return [
      {title:"Assembly overview", detail:focus, orbit:"35deg 68deg auto"},
      {title:"Around the structure",detail:"Inspect the opposite side and component interfaces",orbit:"150deg 72deg auto"},
      {title:"Packaging study",detail:"Look down into the model for spatial relationships",orbit:"45deg 18deg auto"},
      {title:"Lower perspective",detail:"See the underside and mounting details",orbit:"235deg 108deg auto"}
    ];
  }

  function makeModelCard(model) {
    const card = document.createElement("article");
    card.className = "model-card model-card-modern";
    const viewerWrap = document.createElement("div");
    viewerWrap.className = "viewer-wrap viewer-studio";

    const viewer = document.createElement("model-viewer");
    viewer.alt = model.name || "Interactive CAD model";
    viewer.setAttribute("camera-controls", "");
    viewer.setAttribute("touch-action", "pan-y");
    viewer.setAttribute("loading", "lazy");
    viewer.setAttribute("reveal", "auto");
    viewer.setAttribute("environment-image", "neutral");
    viewer.setAttribute("tone-mapping", "agx");
    viewer.setAttribute("exposure", "1.13");
    viewer.setAttribute("shadow-intensity", "0.85");
    viewer.setAttribute("shadow-softness", "0.92");
    viewer.setAttribute("interaction-prompt", "none");
    viewer.setAttribute("orbit-sensitivity", "0.9");
    viewer.setAttribute("zoom-sensitivity", "0.9");
    viewer.setAttribute("camera-orbit", "35deg 68deg auto");
    // Team robot CAD exports use Z-up; rotate before framing so all archive
    // robots stand upright in model-viewer (which assumes Y-up).
    if (model.year && (model.category === "Season Robots" || model.category === "Robot Subsystems")) {
      viewer.setAttribute("orientation", "0deg -90deg 0deg");
    }
    if (model.thumbnail) viewer.setAttribute("poster", safeImagePath(model.thumbnail));

    const media = window.matchMedia ? window.matchMedia("(max-width: 700px)") : {matches:false};
    const reducedMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : {matches:false};
    // Smaller models are automatically prefetched once in view; avoid automatic
    // loading of 50–250 MiB full assemblies or overwhelming mobile devices.
    const limit = 32 * 1024 * 1024;
    const hasFastPreview = !!model.fastPreview?.file;
    const automatic = (hasFastPreview && model.category === "Season Robots") ||
      (model.hosted !== false && model.bytes > 0 && model.bytes <= limit && !model.packed);
    // Guided camera scenes replace endless turntable rotation after loading.

    const status = document.createElement("div");
    status.className = "viewer-state";
    const statusText = document.createElement("span");
    statusText.textContent = automatic ? "3D ready as you scroll" : "Explore the 3D assembly";
    status.appendChild(statusText);

    const error = document.createElement("div");
    error.className = "viewer-error";
    error.hidden = true;
    error.textContent = "Unable to display this model.";

    const fullDetailButton = document.createElement("button");
    fullDetailButton.type = "button";
    fullDetailButton.className = "small-button viewer-full-detail";
    fullDetailButton.textContent = "Inspect original CAD";
    fullDetailButton.hidden = !hasFastPreview;
    fullDetailButton.disabled = true;
    fullDetailButton.title = "Load the full original 3D geometry on demand. This is a substantially larger file.";
    let fullQualityRequested = false;
    const actions = document.createElement("div");
    actions.className = "viewer-overlay-actions";
    const loadButton = document.createElement("button");
    loadButton.type = "button";
    loadButton.className = "viewer-start";
    loadButton.textContent = automatic ? "Loading model…" : "View 3D model";
    loadButton.hidden = automatic;
    actions.appendChild(loadButton);

    const busy = document.createElement("div");
    busy.className = "viewer-busy";
    busy.hidden = true;
    busy.innerHTML = '<span class="mini-spinner" aria-hidden="true"></span><span>Loading CAD…</span>';

    let temporaryModelUrl = null;
    let started = false;
    let loadTimeout = null;
    const releaseModelUrl = () => {
      if (temporaryModelUrl) { URL.revokeObjectURL(temporaryModelUrl); temporaryModelUrl = null; }
    };
    const setError = message => {
      busy.hidden = true;
      status.hidden = true;
      error.textContent = message;
      error.hidden = false;
      loadButton.hidden = false;
      loadButton.disabled = false;
      loadButton.textContent = "Retry 3D";
      started = false;
    };
    const startLoad = () => {
      if (started || model.hosted === false) return;
      // One CAD engine only when a visible 3D card actually requests it.
      ensureModelViewer();
      started = true;
      error.hidden = true;
      status.hidden = true;
      loadButton.hidden = true;
      busy.hidden = false;
      if (!customElements.get("model-viewer")) {
        Promise.race([
          customElements.whenDefined("model-viewer"),
          new Promise((_, reject) => setTimeout(() => reject(new Error("3D renderer unavailable")), 12000))
        ]).then(() => {
          if (card.isConnected) loadModel();
        }).catch(() => setError("3D renderer unavailable. Check your connection."));
      } else loadModel();
    };
    const loadModel = async () => {
      loadTimeout = setTimeout(() => setError("The assembly is taking longer than expected. Try again on a desktop."), 120000);
      try {
        await queueModelLoad(async () => {
          if (!card.isConnected) return;
          if (hasFastPreview && !fullQualityRequested) {
            // A real GPU-ready, meshopt-compressed view of the exact CAD robot.
            viewer.src = model.fastPreview.file;
          } else if (model.packed) {
            releaseModelUrl();
            temporaryModelUrl = await loadPackedModel(model, busy.lastChild);
            viewer.src = temporaryModelUrl;
          } else {
            viewer.src = model.file;
          }
          // Hold the queue slot until the GPU renderer finishes, so a page
          // with many subsystems does not start all of them simultaneously.
          await new Promise(resolve => {
            let settled = false;
            const finish = () => {
              if (settled) return;
              settled = true;
              viewer.removeEventListener("load", finish);
              viewer.removeEventListener("error", finish);
              clearTimeout(watchdog);
              resolve();
            };
            viewer.addEventListener("load", finish);
            viewer.addEventListener("error", finish);
            const watchdog = setTimeout(finish, 120000);
          });
        });
      } catch (err) {
        console.error("Model loading failed", model.id, err);
        clearTimeout(loadTimeout);
        setError("Could not open this model: " + (err?.message || String(err)));
      }
    };

    viewer.addEventListener("load", () => {
      clearTimeout(loadTimeout);
      busy.hidden = true;
      error.hidden = true;
      card.classList.add("model-loaded");
      card.classList.toggle("model-original-ready",fullQualityRequested);
      fullDetailButton.disabled = fullQualityRequested;
      if (fullQualityRequested) fullDetailButton.textContent = "Original CAD loaded";
      releaseModelUrl();
    });
    viewer.addEventListener("progress", e => {
      const progress = Math.max(0, Math.min(100, Math.round((e.detail?.totalProgress || 0) * 100)));
      busy.lastChild.textContent = "Loading CAD… " + progress + "%";
    });
    viewer.addEventListener("error", () => {
      clearTimeout(loadTimeout);
      setError("This CAD file could not be rendered. Try a different browser.");
    });
    loadButton.addEventListener("click", startLoad);
    fullDetailButton.addEventListener("click", () => {
      if (!hasFastPreview || fullQualityRequested || !card.classList.contains("model-loaded")) return;
      fullQualityRequested = true;
      fullDetailButton.disabled = true;
      fullDetailButton.textContent = "Preparing full CAD…";
      busy.lastChild.textContent = "Opening original CAD…";
      busy.hidden = false;
      loadModel();
    });
    // Large assemblies still wait for user intent, but clicking anywhere on
    // the preview starts them — no tiny target required.
    viewerWrap.addEventListener("click", event => {
      if (started || automatic || model.hosted === false) return;
      if (event.target.closest("button, a")) return;
      startLoad();
    });


    if (model.hosted === false) {
      loadButton.disabled = true;
      loadButton.hidden = false;
      loadButton.textContent = "Model not uploaded";
      statusText.textContent = "CAD hosting required";
    }
    viewerWrap.append(viewer, status, actions, busy, error);

    const info = document.createElement("div");
    info.className = "model-info";
    const eyebrow = document.createElement("span");
    eyebrow.className = "model-tag";
    eyebrow.textContent = model.category === "Robot Subsystems" ? "SUBSYSTEM / 3D" : "ASSEMBLY / 3D";
    const title = document.createElement("h3");
    title.textContent = model.name || model.id;
    const description = document.createElement("p");
    description.textContent = model.description || "";
    const controls = document.createElement("div");
    controls.className = "model-actions model-actions-modern";
    if (hasFastPreview) controls.appendChild(fullDetailButton);

    const tourStops = cameraTourFor(model);
    let tourIndex = 0;
    let tourPlaying = false;
    let tourRequested = false;
    let tourManuallyPaused = false;
    let tourVisible = false;
    let tourTimer = null;
    const tourPanel = document.createElement("div");
    tourPanel.className = "viewer-tour-panel";
    tourPanel.hidden = true;
    const tourTop = document.createElement("div");
    tourTop.className = "viewer-tour-overline";
    tourTop.textContent = "ENGINEERING / CAMERA TOUR";
    const tourHeading = document.createElement("strong");
    tourHeading.textContent = tourStops[0].title;
    const tourDetail = document.createElement("p");
    tourDetail.textContent = tourStops[0].detail;
    const tourProgress = document.createElement("div");
    tourProgress.className = "viewer-tour-progress";
    tourProgress.setAttribute("aria-hidden", "true");
    const tourMarks = tourStops.map(() => {
      const mark = document.createElement("span");
      tourProgress.appendChild(mark);
      return mark;
    });
    tourPanel.append(tourTop, tourHeading, tourDetail, tourProgress);
    viewerWrap.appendChild(tourPanel);

    const tourToggle = document.createElement("button");
    tourToggle.type = "button";
    tourToggle.className = "model-icon-control model-tour-toggle";
    tourToggle.textContent = "▶ Guided tour";
    tourToggle.title = "Animate the camera around this CAD model";
    tourToggle.setAttribute("aria-pressed", "false");
    const tourPrevious = document.createElement("button");
    tourPrevious.type = "button";
    tourPrevious.className = "model-icon-control model-tour-step";
    tourPrevious.textContent = "‹";
    tourPrevious.title = "Previous camera view";
    tourPrevious.setAttribute("aria-label", "Previous camera view");
    const tourNext = document.createElement("button");
    tourNext.type = "button";
    tourNext.className = "model-icon-control model-tour-step";
    tourNext.textContent = "›";
    tourNext.title = "Next camera view";
    tourNext.setAttribute("aria-label", "Next camera view");

    const applyTourStop = () => {
      const shot = tourStops[tourIndex];
      viewer.removeAttribute("auto-rotate");
      viewer.setAttribute("interpolation-decay", "220");
      viewer.cameraTarget = "auto auto auto";
      viewer.cameraOrbit = shot.orbit;
      tourPanel.hidden = false;
      tourHeading.textContent = String(tourIndex + 1).padStart(2,"0") + " / " + shot.title;
      tourDetail.textContent = shot.detail;
      tourMarks.forEach((mark,index) => mark.classList.toggle("is-active",index === tourIndex));
      rotate.textContent = "↻ Rotate";
      rotate.setAttribute("aria-pressed","false");
    };
    const pauseTour = (manual = false) => {
      if (manual) tourManuallyPaused = true;
      tourPlaying = false;
      tourRequested = false;
      if (tourTimer !== null) clearTimeout(tourTimer);
      tourTimer = null;
      tourToggle.textContent = "▶ Guided tour";
      tourToggle.setAttribute("aria-pressed","false");
    };
    const scheduleTour = () => {
      if (tourTimer !== null) clearTimeout(tourTimer);
      if (!tourPlaying) return;
      tourTimer = setTimeout(() => {
        if (!tourPlaying || !card.isConnected) {pauseTour(); return;}
        tourIndex = (tourIndex + 1) % tourStops.length;
        applyTourStop();
        scheduleTour();
      }, 4300);
    };
    const playTour = () => {
      if (model.hosted === false) return;
      tourManuallyPaused = false;
      if (!card.classList.contains("model-loaded")) {
        tourRequested = true;
        startLoad();
        tourToggle.textContent = "Preparing tour…";
        return;
      }
      tourRequested = false;
      tourPlaying = true;
      tourToggle.textContent = "Ⅱ Pause tour";
      tourToggle.setAttribute("aria-pressed","true");
      applyTourStop();
      scheduleTour();
    };
    tourToggle.addEventListener("click", () => tourPlaying ? pauseTour(true) : playTour());
    const stepTour = delta => {
      pauseTour(true);
      tourIndex = (tourIndex + delta + tourStops.length) % tourStops.length;
      if (!card.classList.contains("model-loaded")) startLoad();
      applyTourStop();
    };
    tourPrevious.addEventListener("click", () => stepTour(-1));
    tourNext.addEventListener("click", () => stepTour(1));
    // Hands-on orbiting always wins over an automated camera move.
    viewer.addEventListener("pointerdown", () => pauseTour(true));
    viewer.addEventListener("wheel", () => pauseTour(true), {passive:true});
    viewer.addEventListener("keydown", () => pauseTour(true));
    viewer.addEventListener("error", pauseTour);
    viewer.addEventListener("load", () => {
      if (tourRequested || (tourVisible && !reducedMotion.matches && !tourManuallyPaused)) playTour();
      // GLB-native mechanism animation, if the asset author included it.
      const clips = Array.isArray(viewer.availableAnimations) ? viewer.availableAnimations : [];
      if (clips.length) {
        nativeMotion.hidden = false;
        nativeMotion.textContent = "▶ Mechanism motion";
        if (clips.length > 1) {
          clipPicker.hidden = false;
          clipPicker.replaceChildren();
          clips.forEach(name => {
            const option = document.createElement("option");
            option.value = name;
            option.textContent = name;
            clipPicker.appendChild(option);
          });
        }
      }
    });

    controls.append(tourToggle, tourPrevious, tourNext);
    const nativeMotion = document.createElement("button");
    nativeMotion.type = "button";
    nativeMotion.className = "model-icon-control model-motion-toggle";
    nativeMotion.hidden = true;
    nativeMotion.textContent = "▶ Mechanism motion";
    const clipPicker = document.createElement("select");
    clipPicker.className = "model-motion-select";
    clipPicker.setAttribute("aria-label","Choose CAD motion clip");
    clipPicker.hidden = true;
    clipPicker.addEventListener("change", () => {
      viewer.animationName = clipPicker.value;
      if (!viewer.paused) viewer.play();
    });
    nativeMotion.addEventListener("click", () => {
      if (viewer.paused) {
        pauseTour(true);
        if (clipPicker.value) viewer.animationName = clipPicker.value;
        viewer.play();
        nativeMotion.textContent = "Ⅱ Pause mechanism";
      } else {
        viewer.pause();
        nativeMotion.textContent = "▶ Mechanism motion";
      }
    });
    controls.append(nativeMotion,clipPicker);
    // Play camera scenes only while the model is visible. This keeps pages
    // with many robot subsystems from animating in the background.
    if ("IntersectionObserver" in window) {
      const tourObserver = new IntersectionObserver(entries => {
        tourVisible = entries.some(entry => entry.isIntersecting);
        if (!tourVisible && tourPlaying) pauseTour();
        else if (tourVisible && card.classList.contains("model-loaded") &&
                 !tourPlaying && !tourManuallyPaused && !reducedMotion.matches) playTour();
      }, {threshold:0.24});
      tourObserver.observe(card);
    }

    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "model-icon-control";
    reset.textContent = "↺ Reset";
    reset.title = "Reset camera position";
    reset.addEventListener("click", () => {
      pauseTour(true);
      tourPanel.hidden = true;
      viewer.cameraOrbit = "35deg 68deg auto";
      viewer.cameraTarget = "auto auto auto";
      viewer.fieldOfView = "auto";
      if (typeof viewer.jumpCameraToGoal === "function") viewer.jumpCameraToGoal();
    });
    controls.appendChild(reset);

    const rotate = document.createElement("button");
    rotate.type = "button";
    rotate.className = "model-icon-control";
    rotate.textContent = "↻ Rotate";
    rotate.setAttribute("aria-pressed", "false");
    rotate.addEventListener("click", () => {
      pauseTour(true);
      tourPanel.hidden = true;
      const enabled = !viewer.hasAttribute("auto-rotate");
      if (enabled) viewer.setAttribute("auto-rotate", "");
      else viewer.removeAttribute("auto-rotate");
      rotate.textContent = enabled ? "Ⅱ Pause spin" : "↻ Rotate";
      rotate.setAttribute("aria-pressed", String(enabled));
    });
    controls.appendChild(rotate);

    const fullscreen = document.createElement("button");
    fullscreen.type = "button";
    fullscreen.className = "model-icon-control";
    fullscreen.textContent = "⛶ Expand";
    fullscreen.addEventListener("click", async () => {
      try { if (viewerWrap.requestFullscreen) await viewerWrap.requestFullscreen(); }
      catch (e) { console.warn("Fullscreen unavailable", e); }
    });
    controls.appendChild(fullscreen);

    if (model.hosted !== false && !model.packed) {
      const download = document.createElement("a");
      download.href = model.file;
      download.className = "model-file-link";
      download.textContent = "↓ GLB";
      download.setAttribute("download", "");
      controls.appendChild(download);
    }
    if (model.onshapeUrl) {
      const link = document.createElement("a");
      link.href = model.onshapeUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "model-file-link";
      link.textContent = "Onshape ↗";
      controls.appendChild(link);
    }
    info.append(eyebrow, title, description, controls);
    card.append(viewerWrap, info);

    if (automatic) {
      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
          if (entries.some(e => e.isIntersecting)) {
            observer.disconnect();
            startLoad();
          }
        }, {rootMargin:"220px 0px", threshold:0.01});
        observer.observe(card);
      } else {
        loadButton.hidden = false;
        loadButton.textContent = "View 3D model";
      }
    }
    return card;
  }

  function renderModelCollection(container, models, emptyText) {
    const grid = document.createElement("div");
    grid.className = "model-grid";
    if (!models.length) {
      const note = document.createElement("p");
      note.className = "empty-note";
      note.textContent = emptyText || "No models have been added here yet.";
      container.appendChild(note);
      return;
    }
    models.forEach(model => grid.appendChild(makeModelCard(model)));
    container.appendChild(grid);
  }

  function renderModelPlaceholders(article) {
    article.querySelectorAll("[data-model-id]").forEach(slot => {
      const model = modelCatalog.find(item => item.id === slot.dataset.modelId);
      if (!model) {
        slot.className = "model-placeholder-error";
        slot.textContent = "Model not found in models/catalog.json. Check the model ID.";
        return;
      }
      slot.replaceWith(makeModelCard(model));
    });
  }


  function renderHomeShowcase(article) {
    const section = document.createElement("section");
    section.className = "home-showcase";
    const heading = document.createElement("div");
    heading.className = "section-heading";
    const kicker = document.createElement("span");
    kicker.textContent = "01 / START EXPLORING";
    const title = document.createElement("h2");
    title.textContent = "Inside the workshop";
    heading.append(kicker, title);
    section.appendChild(heading);

    const links = [
      {href: "?page=robot-2026", index: "01", title: "Meet RICOCHET", detail: "2026 / REBUILT — CAD and subsystem notes"},
      {href: "?page=robot-archive", index: "02", title: "Robot archive", detail: "DEADPOOL and RICOCHET, plus our offseason projects"},
      {href: "?page=cad-library", index: "03", title: "Explore the CAD", detail: "Assemblies you can rotate, zoom and inspect"},
      {href: "?page=design-philosophy", index: "04", title: "How we approach design", detail: "Tradeoffs, iteration and practical engineering"}
    ];
    const list = document.createElement("div");
    list.className = "home-link-grid";
    links.forEach(item => {
      const link = document.createElement("a"); link.href = item.href; link.className = "home-link";
      const number = document.createElement("span"); number.className = "home-link-number"; number.textContent = item.index;
      const name = document.createElement("strong"); name.textContent = item.title;
      const detail = document.createElement("span"); detail.className = "home-link-detail"; detail.textContent = item.detail;
      const arrow = document.createElement("span"); arrow.className = "home-link-arrow"; arrow.setAttribute("aria-hidden","true"); arrow.textContent = "↗";
      link.append(number, name, detail, arrow); list.appendChild(link);
    });
    section.appendChild(list);
    const note = document.createElement("div");
    note.className = "home-notebook";
    const accent = document.createElement("span"); accent.className = "notebook-tag"; accent.textContent = "FROM THE DESIGN TABLE";
    const para = document.createElement("p");
    para.textContent = "A good robot is more than a finished assembly. It's the sketches, conversations, prototypes and fixes that got it there. This archive is where we keep that story.";
    note.append(accent, para); section.appendChild(note);
    article.appendChild(section);
  }

  function addArticleOutline(article) {
    const heads = [...article.querySelectorAll("h2")].filter(h => !h.closest(".page-models,.home-showcase,.sponsor-grid,.robot-workbench"));
    if (heads.length < 3) return;
    const outline = document.createElement("nav"); outline.className = "article-outline";
    outline.setAttribute("aria-label", "On this page");
    const label = document.createElement("span"); label.textContent = "ON THIS PAGE";
    label.className = "outline-label"; outline.appendChild(label);
    const list = document.createElement("div"); list.className = "outline-links";
    heads.forEach((h,i) => {
      const id = "section-" + (i+1);
      h.id = id;
      const anchor = document.createElement("a"); anchor.href = "#" + id;
      anchor.textContent = h.textContent.trim(); list.appendChild(anchor);
    });
    outline.appendChild(list);
    const first = article.querySelector("h1");
    if (first) first.insertAdjacentElement("afterend", outline);
    else article.prepend(outline);
  }

  function renderRobotsPage(article) {
    const section = document.createElement("section");
    section.className = "robot-directory";
    const intro = document.createElement("p");
    intro.className = "directory-caption";
    intro.textContent = "A record of what we built. Choose a season to explore its CAD assembly and engineering notes.";
    section.appendChild(intro);
    for (const robot of robots) {
      const row = document.createElement("a");
      row.className = "robot-directory-item";
      row.href = "?page=" + encodeURIComponent(robot.pageId);
      row.innerHTML = "";
      const year = document.createElement("span"); year.textContent = robot.season || "SEASON";
      const name = document.createElement("strong"); name.textContent = robot.name || "Robot documentation";
      const status = document.createElement("small"); status.textContent = robot.status || "Documentation in progress";
      const arrow = document.createElement("span"); arrow.className = "directory-arrow"; arrow.setAttribute("aria-hidden", "true"); arrow.textContent = "↗";
      row.append(year, name, status, arrow); section.appendChild(row);
    }
    if (!robots.length) {
      const p = document.createElement("p"); p.className = "empty-note";
      p.textContent = "Add a robot entry in robots.json and its page in navigation.json to populate this archive.";
      section.appendChild(p);
    }
    article.append(section);
  }

  function renderSponsorsPage(article) {
    const section = document.createElement("section");
    section.className = "sponsor-grid";
    if (!sponsors.length) {
      const note = document.createElement("p");
      note.className = "empty-note";
      note.textContent = "Sponsor listings will appear here once the team adds approved logos and information to sponsors.json.";
      section.appendChild(note);
    } else {
      sponsors.forEach(sponsor => {
        const card = document.createElement("div");
        card.className = "sponsor-card";
        if (sponsor.logo) {
          const img = document.createElement("img");
          img.src = safeImagePath(sponsor.logo);
          img.alt = (sponsor.name || "Sponsor") + " logo";
          img.loading = "lazy";
          card.appendChild(img);
        }
        const name = document.createElement("h2");
        name.textContent = sponsor.name || "Sponsor";
        card.appendChild(name);
        if (sponsor.level) {
          const level = document.createElement("p");
          level.className = "sponsor-level";
          level.textContent = sponsor.level;
          card.appendChild(level);
        }
        if (sponsor.description) {
          const desc = document.createElement("p");
          desc.textContent = sponsor.description;
          card.appendChild(desc);
        }
        if (sponsor.url) {
          const link = document.createElement("a");
          link.href = sponsor.url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = "Visit website ↗";
          card.appendChild(link);
        }
        section.appendChild(card);
      });
    }
    article.appendChild(section);
  }

  // Heavy CAD libraries are only fetched if the visitor opens a CAD page.
  let explorerScriptPromise;
  function ensureRobotExplorer() {
    if (window.PairOfDiceExplorer) return Promise.resolve();
    if (explorerScriptPromise) return explorerScriptPromise;
    explorerScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'robot-explorer.js?v=ricochet-binder-20261114-physicsfix';
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error('Robot explorer script unavailable'));
      document.head.appendChild(script);
    });
    return explorerScriptPromise;
  }
  function ensureModelViewer() {
    if (customElements.get('model-viewer') || document.querySelector('script[data-cad-model-viewer]')) return;
    // Meshopt is required for fast-CAD previews; configure before web component registers.
    self.ModelViewerElement = self.ModelViewerElement || {};
    self.ModelViewerElement.meshoptDecoderLocation =
      'https://cdn.jsdelivr.net/npm/meshoptimizer@0.25.0/meshopt_decoder.js';
    const script = document.createElement('script');
    script.dataset.cadModelViewer = 'true';
    script.type = 'module';
    script.src = 'https://unpkg.com/@google/model-viewer@4.1.0/dist/model-viewer.min.js';
    document.head.appendChild(script);
  }

  // Artwork is opt-in: no missing-image requests, no placeholders passed off as final art.
  // The manifest is populated only after the four hand drawings are approved.
  async function loadWelcomeArt() {
    const assets = await readJson("assets/welcome/manifest.json", {});
    const allowed = ["designAce", "designBackground", "robotAce", "robotBackground"];
    allowed.forEach(name => {
      const file = typeof assets[name] === "string" ? assets[name].trim() : "";
      if (!/^assets\/welcome\/[a-zA-Z0-9._/-]+\.(?:png|jpe?g|webp|avif)$/i.test(file) || file.includes("..")) return;
      const slot = document.querySelector('[data-welcome-asset="' + name + '"]');
      if (!slot) return;
      const img = new Image();
      img.alt = "";
      img.decoding = "async";
      img.loading = "lazy";
      img.onload = () => {
        slot.appendChild(img);
        slot.classList.add("has-art");
      };
      img.src = file;
    });
  }

  function setWelcomeMode(pageId) {
    const home = pageId === "home";
    document.body.classList.toggle("welcome-mode", home);
    $("welcomeGateway").hidden = !home;
    document.documentElement.classList.remove("initial-home");
  }

  async function loadPage(key, animate = true) {
    const requestId = ++pageRequestId;
    const meta = pageMap[key] || pageMap.home;
    if (!meta) return;


    const intro = $("pageIntro");
    const content = $("content");
    if (animate && currentPage !== key) {
      intro.classList.add("page-fade");
      content.classList.add("page-fade");
      // No deliberate 100ms delay; transition only while real content resolves.
    }

    setWelcomeMode(meta.id);
    $("pageTitle").textContent = meta.title || meta.label;
    document.title = meta.id === "home"
      ? "Pair of Dice Design | FRC Team 7426"
      : (meta.title || meta.label || "Engineering Archive") + " | Pair of Dice Design";
    $("pageEyebrow").textContent = meta.eyebrow || "PAIR OF DICE DESIGN";
    $("pageDescription").textContent = meta.description || "";
    setActiveNavigation(meta.id);

    // Keep the previous page visible while retrieving the next, rather than
    // clearing the screen and showing a flickering "Loading page" placeholder.
    try {
      let markdown = await readPageText(meta.file);
      if (requestId !== pageRequestId) return;
      // Markdown files are stored in /content but rendered on index.html. Normalize paths
      // so the image paths work consistently on GitHub Pages project sites.
      markdown = markdown.replace(/\((?:\.\.\/)+assets\//g, "(assets/");
      // Tokens for the interactive binder become one continuous full-robot workbench.
      markdown = markdown.replace(/\{\{explorer:(2025|2026)\}\}/g,
        '<section class="robot-explorer-slot" data-explorer-year="$1"></section>');
      // A model token becomes a viewer at the exact point where it appears in Markdown.
      markdown = markdown.replace(/\{\{model:([a-zA-Z0-9_-]+)\}\}/g,
        '<div class="model-slot" data-model-id="$1"></div>');
      content.innerHTML = window.marked && window.DOMPurify ? DOMPurify.sanitize(marked.parse(markdown), {ADD_ATTR: ["data-model-id","data-explorer-year","data-explore-system"]}) : "<pre></pre>";
      if (!window.marked || !window.DOMPurify) content.querySelector("pre").textContent = markdown;

      const placedIds = [...content.querySelectorAll('[data-model-id]')].map(node => node.dataset.modelId);
      renderModelPlaceholders(content);

      const interactiveBinder = content.querySelector("[data-explorer-year]");
      if (interactiveBinder) {
        ensureRobotExplorer().then(() => {
          if (requestId === pageRequestId && interactiveBinder.isConnected && window.PairOfDiceExplorer)
            window.PairOfDiceExplorer.mount(interactiveBinder,interactiveBinder.dataset.explorerYear,modelCatalog,loadPackedModel);
        }).catch(error => console.warn('Robot explorer unavailable:', error));
      }

      let pageModels = modelCatalog.filter(model => Array.isArray(model.pages) && model.pages.includes(meta.id));
      if (meta.modelType) pageModels = pageModels.filter(model => model.type === meta.modelType);
      pageModels = pageModels.filter(model => !placedIds.includes(model.id));
      if (interactiveBinder) {
        pageModels = pageModels.filter(model => model.year !== Number(interactiveBinder.dataset.explorerYear));
      }
      if (meta.showAllModels) pageModels = modelCatalog.slice().filter(model => !placedIds.includes(model.id));

      if (pageModels.length) {
        const section = document.createElement("section");
        section.className = "page-models";
        const heading = document.createElement("h2");
        heading.textContent = meta.modelType === "part" ? "Parts" : meta.modelType === "assembly" ? "Assemblies" : "Models on this page";
        section.appendChild(heading);
        renderModelCollection(section, pageModels, "No models have been assigned to this page yet.");
        content.appendChild(section);
      } else if (meta.showAllModels || meta.modelType) {
        const section = document.createElement("section");
        section.className = "page-models";
        const heading = document.createElement("h2");
        heading.textContent = meta.modelType === "part" ? "Parts" : meta.modelType === "assembly" ? "Assemblies" : "Models";
        section.appendChild(heading);
        renderModelCollection(section, [], "No models have been added here yet. Follow HOW-TO-EDIT.md to add your first model.");
        content.appendChild(section);
      }

      if (meta.id === "sponsors") renderSponsorsPage(content);
      if (meta.id === "home") renderHomeShowcase(content);
      if (meta.id.startsWith("robot-") && meta.id !== "robot-archive") addArticleOutline(content);
      if (meta.id === "robot-archive") renderRobotsPage(content);
      if (meta.id !== "home" && !meta.id.startsWith("robot-")) addArticleOutline(content);
      if (meta.id === "home" && sponsors.length) renderFooterSponsors();
    } catch (error) {
      console.error(error);
      content.innerHTML = "<h2>Page could not be loaded</h2><p>Check that <code>content/" + String(meta.file).replace(/[<>&"]/g, "") + "</code> exists and that its name matches the entry in <code>navigation.json</code>.</p>";
    }

    $("sidebar").classList.remove("open");
    $("menuButton").setAttribute("aria-expanded", "false");
    currentPage = meta.id;
    intro.classList.remove("page-fade");
    content.classList.remove("page-fade");

  }

  function renderFooterSponsors() {
    const strip = $("sponsorStrip");
    const root = $("footerSponsors");
    root.replaceChildren();
    if (!sponsors.length) {
      strip.hidden = true;
      return;
    }
    sponsors.slice(0, 6).forEach(sponsor => {
      if (!sponsor.logo) return;
      const img = document.createElement("img");
      img.src = safeImagePath(sponsor.logo);
      img.alt = (sponsor.name || "Sponsor") + " logo";
      img.loading = "lazy";
      root.appendChild(img);
    });
    strip.hidden = root.children.length === 0;
  }

  function hideLoader() {
    const loader = $("siteLoader");
    const loading = settings.loading || DEFAULT_SETTINGS.loading;
    const elapsed = Date.now() - loaderStartedAt;
    const minimum = Math.max(0, Number(loading.minimumDisplayMs) || 0);
    setTimeout(() => {
      loader.classList.add("loader-hidden");
      setTimeout(() => { loader.hidden = true; }, 450);
    }, Math.max(0, minimum - elapsed));
  }

  async function init() {
    const [settingsData, navData, catalogData, sponsorData, robotsData, fastData, subsystemFastData] = await Promise.all([
      readJson("settings.json", DEFAULT_SETTINGS),
      readJson("navigation.json", []),
      readJson("models/catalog.json", { models: [] }),
      readJson("sponsors.json", { sponsors: [] }),
      readJson("robots.json", { robots: [] }),
      readJson("models/preview/catalog.json", {models:{}}),
      readJson("models/preview/subsystems.json", {models:{}})
    ]);

    settings = settingsData || DEFAULT_SETTINGS;
    navigation = Array.isArray(navData) ? navData : [];
    modelCatalog = Array.isArray(catalogData.models) ? catalogData.models : [];
    previewCatalog = fastData && typeof fastData.models === 'object' ? fastData : {models:{}};
    modelCatalog.forEach(model => {
      const preview = model.category === 'Season Robots'
        ? previewCatalog.models[model.year]
        : model.category === 'Robot Subsystems'
          ? subsystemFastData?.models?.[model.id] : null;
      if (preview?.file && /^models\/preview\/(?:subsystems\/)?[\w-]+\.glb$/.test(preview.file)) {
        model.fastPreview = preview;
        if (model.category === 'Season Robots')
          model.thumbnail = 'models/preview/posters/' + model.year + '.jpg';
      }
    });
    sponsors = Array.isArray(sponsorData.sponsors) ? sponsorData.sponsors : [];
    robots = Array.isArray(robotsData.robots) ? robotsData.robots : [];
    pageMap = flattenNavigation(navigation);

    // Add a safe fallback if navigation.json is missing or misconfigured.
    if (!pageMap.home) {
      navigation = [{ label: "START HERE", items: [{ id: "home", label: "Overview", file: "home.md", title: "Pair of Dice Design" }] }];
      pageMap = flattenNavigation(navigation);
    }

    applySettings();
    buildNavigation();
    renderFooterSponsors();
    loadWelcomeArt();
    // These two tiny landing pages can be ready before the visitor clicks.
    prefetchPage('design-teaching');
    prefetchPage('robot-archive');

    const params = new URLSearchParams(location.search);
    const requested = params.get("page");
    const initialPage = requested && pageMap[requested] ? requested : "home";
    await loadPage(initialPage, false);
    hideLoader();
  }

  $("navigation").addEventListener("click", event => {
    const link = event.target.closest("a[data-page]");
    if (!link) return;
    event.preventDefault();
    const next = link.dataset.page;
    $("sidebar").classList.remove("open");
    $("menuButton").setAttribute("aria-expanded", "false");
    if (next === currentPage) return;
    history.pushState({ page: next }, "", "?page=" + encodeURIComponent(next));
    loadPage(next, true);
  });

  // The side panels and central calls-to-action use the existing in-page router.
  $("welcomeGateway").addEventListener("pointerover", event => {
    const link = event.target.closest('a[data-page]');
    if (link) prefetchPage(link.dataset.page);
  }, {passive:true});
  $("welcomeGateway").addEventListener("focusin", event => {
    const link = event.target.closest('a[data-page]');
    if (link) prefetchPage(link.dataset.page);
  });
  $("welcomeGateway").addEventListener("click", event => {
    const link = event.target.closest("a[data-page]");
    if (!link || !pageMap[link.dataset.page]) return;
    event.preventDefault();
    const next = link.dataset.page;
    if (next === currentPage) return;
    history.pushState({ page: next }, "", "?page=" + encodeURIComponent(next));
    loadPage(next, true);
    window.scrollTo({ top: 0, behavior: "instant" });
  });

  $("content").addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    const url = new URL(link.href, location.href);
    const page = url.searchParams.get("page");
    if (url.origin === location.origin && page && pageMap[page]) {
      event.preventDefault();
      history.pushState({ page }, "", "?page=" + encodeURIComponent(page));
      loadPage(page, true);
    }
  });

  $("brandName").closest("a").addEventListener("click", event => {
    event.preventDefault();
    history.pushState({ page: "home" }, "", "./");
    loadPage("home", true);
  });

  $("homeCrumb").addEventListener("click", event => {
    event.preventDefault();
    history.pushState({ page: "home" }, "", "./");
    loadPage("home", true);
  });

  $("menuButton").addEventListener("click", () => {
    const open = $("sidebar").classList.toggle("open");
    $("menuButton").setAttribute("aria-expanded", String(open));
  });

  window.addEventListener("popstate", () => {
    const page = new URLSearchParams(location.search).get("page") || "home";
    loadPage(pageMap[page] ? page : "home", true);
  });

  // If configuration or network requests stall, the loading screen still gets dismissed.
  setTimeout(() => {
    if (!$("siteLoader").classList.contains("loader-hidden")) hideLoader();
  }, 12000);

  // Defer content setup until optional markdown libraries have loaded.
  // The welcome hero above is already visible while this initializes.
  document.addEventListener('DOMContentLoaded', () => {
    init().catch(error => {
      console.error(error);
      $("content").innerHTML = "<h2>Website setup could not load</h2><p>Check that the JSON settings files are present and valid.</p>";
    });
  }, {once: true});
})();
