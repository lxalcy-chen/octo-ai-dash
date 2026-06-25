const DEMO_QUERY_PARAM = "demo";

const CAMERA = {
  followScale: 1.018,
  followStrength: 14,
  cardScale: 1.12,
  inputScale: 1.12,
  metricScaleBoost: 0.055,
  focusYOffsetRatio: 0.44,
  lerp: 0.07,
  idleReturnMs: 2000,
  leaveDelayMs: 300,
  followUpdateMs: 42,
  rectCacheMs: 180,
};

const cardToneById: Record<string, "positive" | "risk"> = {
  taobao: "positive",
  jd: "positive",
  douyin: "risk",
  pdd: "risk",
};

export const isDemoRecordingMode = () => {
  if (typeof window === "undefined") return false;

  const params = new URLSearchParams(window.location.search);
  return params.get(DEMO_QUERY_PARAM) === "1";
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

class DemoController {
  private started = false;
  private paused = false;
  private frameId = 0;
  private leaveTimer = 0;
  private idleTimer = 0;
  private lastPointerTarget: EventTarget | null = null;
  private activeCard: HTMLElement | null = null;
  private activeMetric: HTMLElement | null = null;
  private activeInput: HTMLElement | null = null;
  private activeCameraRoot: HTMLElement | null = null;
  private activeViewport: HTMLElement | null = null;
  private removeOverlay?: () => void;
  private cachedViewportRect: DOMRect | null = null;
  private cachedViewportElement: HTMLElement | Element | null = null;
  private cachedViewportAt = 0;
  private lastFollowUpdateAt = 0;

  private current = { x: 0, y: 0, scale: 1 };
  private target = { x: 0, y: 0, scale: 1 };
  private pointer = { x: 0, y: 0 };

  start = () => {
    if (!isDemoRecordingMode() || this.started) return;

    this.started = true;
    this.paused = false;
    document.documentElement.classList.add("demo-recording-mode");
    document.body.classList.add("demo-recording-mode");
    this.ensureOverlay();
    this.bind();
    this.resetCamera(false);

    window.setTimeout(() => {
      document.querySelector<HTMLElement>("[data-demo-section='platform-comparison']")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest",
      });
    }, 700);

    this.frameId = window.requestAnimationFrame(this.tick);
  };

  pause = () => {
    this.paused = true;
    document.body.classList.add("demo-paused");
  };

  resume = () => {
    this.paused = false;
    document.body.classList.remove("demo-paused");
  };

  replay = () => {
    this.clearFocus();
    this.resetCamera(true);
  };

  exit = () => {
    this.clearFocus();
    this.resetCamera(true);
  };

  stop = () => {
    if (!this.started) return;

    this.started = false;
    this.paused = false;
    window.cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.leaveTimer);
    window.clearTimeout(this.idleTimer);
    this.clearFocus();
    this.resetCamera(false);
    this.activeCameraRoot = null;
    this.activeViewport = null;
    this.cachedViewportRect = null;
    this.cachedViewportElement = null;
    document.documentElement.classList.remove("demo-recording-mode");
    document.body.classList.remove("demo-recording-mode", "demo-paused", "demo-has-focus");
    this.removeOverlay?.();
    this.removeOverlay = undefined;
    this.unbind();
  };

  private bind = () => {
    window.addEventListener("mousemove", this.handleMouseMove, { passive: true });
    window.addEventListener("pointerover", this.handlePointerOver);
    window.addEventListener("pointerout", this.handlePointerOut);
    window.addEventListener("focusin", this.handleFocusIn);
    window.addEventListener("focusout", this.handleFocusOut);
    window.addEventListener("keydown", this.handleKeydown);
  };

  private unbind = () => {
    window.removeEventListener("mousemove", this.handleMouseMove);
    window.removeEventListener("pointerover", this.handlePointerOver);
    window.removeEventListener("pointerout", this.handlePointerOut);
    window.removeEventListener("focusin", this.handleFocusIn);
    window.removeEventListener("focusout", this.handleFocusOut);
    window.removeEventListener("keydown", this.handleKeydown);
  };

  private getCamera = () => this.activeCameraRoot ?? document.querySelector<HTMLElement>("[data-demo-camera-root]");
  private getViewport = () => this.activeViewport ?? document.querySelector<HTMLElement>(".demo-viewport") ?? document.documentElement;

  private tick = () => {
    const camera = this.getCamera();
    if (camera && !this.paused) {
      this.current.x = lerp(this.current.x, this.target.x, CAMERA.lerp);
      this.current.y = lerp(this.current.y, this.target.y, CAMERA.lerp);
      this.current.scale = lerp(this.current.scale, this.target.scale, CAMERA.lerp);

      camera.style.setProperty("--demo-camera-x", `${this.current.x.toFixed(2)}px`);
      camera.style.setProperty("--demo-camera-y", `${this.current.y.toFixed(2)}px`);
      camera.style.setProperty("--demo-camera-scale", this.current.scale.toFixed(4));
    }

    this.frameId = window.requestAnimationFrame(this.tick);
  };

  private handleMouseMove = (event: MouseEvent) => {
    const targetElement = event.target as HTMLElement;
    const now = performance.now();
    this.pointer = { x: event.clientX, y: event.clientY };
    this.lastPointerTarget = event.target;

    window.clearTimeout(this.idleTimer);
    this.idleTimer = window.setTimeout(() => {
      if (!this.activeCard && !this.activeInput && !this.paused) {
        this.target = { x: 0, y: 0, scale: 1 };
      }
    }, CAMERA.idleReturnMs);

    if (this.activeCard || this.activeInput || this.paused) return;
    if (this.isAmbientFollowDisabled(targetElement)) return;
    if (now - this.lastFollowUpdateAt < CAMERA.followUpdateMs) return;
    this.lastFollowUpdateAt = now;

    this.setActiveCameraFromElement(targetElement);

    const viewport = this.getViewportRect();
    const nx = (event.clientX - (viewport.left + viewport.width / 2)) / (viewport.width / 2);
    const ny = (event.clientY - (viewport.top + viewport.height / 2)) / (viewport.height / 2);

    this.target = {
      x: clamp(-nx * CAMERA.followStrength, -CAMERA.followStrength, CAMERA.followStrength),
      y: clamp(-ny * CAMERA.followStrength, -CAMERA.followStrength, CAMERA.followStrength),
      scale: CAMERA.followScale,
    };
  };

  private handlePointerOver = (event: PointerEvent) => {
    const target = event.target as HTMLElement;
    const metric = target.closest<HTMLElement>("[data-demo-metric]");
    const card = target.closest<HTMLElement>("[data-demo-card]");

    if (card) {
      window.clearTimeout(this.leaveTimer);
      if (card !== this.activeCard) {
        this.focusCard(card);
      }
    }

    if (metric) {
      this.focusMetric(metric);
    }
  };

  private handlePointerOut = (event: PointerEvent) => {
    const related = event.relatedTarget as Node | null;
    const card = (event.target as HTMLElement).closest<HTMLElement>("[data-demo-card]");
    const metric = (event.target as HTMLElement).closest<HTMLElement>("[data-demo-metric]");

    if (metric && related && metric.contains(related)) return;
    if (metric) this.clearMetric();

    if (!card || (related && card.contains(related))) return;

    this.leaveTimer = window.setTimeout(() => {
      if (!this.activeCard?.matches(":hover")) {
        this.clearFocus();
        this.applyFollowFromPointer();
      }
    }, CAMERA.leaveDelayMs);
  };

  private handleFocusIn = (event: FocusEvent) => {
    const inputTarget = (event.target as HTMLElement).closest<HTMLElement>("[data-demo-input]");
    if (!inputTarget) return;
    this.focusInput(inputTarget);
  };

  private handleFocusOut = (event: FocusEvent) => {
    const inputTarget = (event.target as HTMLElement).closest<HTMLElement>("[data-demo-input]");
    if (!inputTarget) return;

    window.setTimeout(() => {
      if (!inputTarget.matches(":focus-within")) {
        this.clearInputFocus();
      }
    }, CAMERA.leaveDelayMs);
  };

  private focusCard = (card: HTMLElement) => {
    this.activeCard = card;
    document.body.classList.add("demo-has-focus");

    const cardId = card.dataset.demoCard ?? "";
    const tone = cardToneById[cardId] ?? "positive";
    document.querySelectorAll<HTMLElement>("[data-demo-card]").forEach((item) => {
      item.classList.toggle("demo-card-focused", item === card);
      item.classList.toggle("demo-card-dimmed", item !== card);
      item.classList.remove("demo-card-risk", "demo-card-positive");
    });
    card.classList.add(tone === "risk" ? "demo-card-risk" : "demo-card-positive");

    if (this.usesLocalCardFocus(card)) {
      this.resetCamera(true);
      return;
    }

    this.focusCameraOn(card, CAMERA.cardScale);
  };

  private focusMetric = (metric: HTMLElement) => {
    this.clearMetric();
    this.activeMetric = metric;

    const tone = metric.dataset.demoTone ?? (["return-rate", "after-sale-loss"].includes(metric.dataset.demoMetric ?? "") ? "risk" : "positive");
    metric.classList.add("demo-metric-focused", tone === "risk" ? "demo-metric-risk" : "demo-metric-positive");

    if (this.activeCard && !this.usesLocalCardFocus(this.activeCard)) {
      this.focusCameraOn(this.activeCard, CAMERA.cardScale + CAMERA.metricScaleBoost);
    }
  };

  private focusInput = (inputTarget: HTMLElement) => {
    this.clearFocus();
    this.activeInput = inputTarget;
    inputTarget.classList.add("demo-input-focused");
  };

  private clearInputFocus = () => {
    this.activeInput?.classList.remove("demo-input-focused");
    this.activeInput = null;
  };

  private clearMetric = () => {
    this.activeMetric?.classList.remove("demo-metric-focused", "demo-metric-risk", "demo-metric-positive");
    this.activeMetric = null;
    if (this.activeCard && !this.usesLocalCardFocus(this.activeCard)) {
      this.focusCameraOn(this.activeCard, CAMERA.cardScale);
    }
  };

  private clearFocus = () => {
    window.clearTimeout(this.leaveTimer);
    this.clearMetric();
    this.clearInputFocus();
    this.activeCard = null;
    document.body.classList.remove("demo-has-focus");
    document.querySelectorAll<HTMLElement>("[data-demo-card]").forEach((item) => {
      item.classList.remove("demo-card-focused", "demo-card-dimmed", "demo-card-risk", "demo-card-positive");
    });
  };

  private focusCameraOn = (element: HTMLElement, scale: number) => {
    this.setActiveCameraFromElement(element);
    const viewport = this.getViewportRect(true);
    const rect = element.getBoundingClientRect();
    const desiredX = viewport.left + viewport.width / 2;
    const desiredY = viewport.top + viewport.height * CAMERA.focusYOffsetRatio;
    const deltaX = desiredX - (rect.left + rect.width / 2);
    const deltaY = desiredY - (rect.top + rect.height / 2);

    this.target = {
      x: clamp(this.current.x + deltaX, -viewport.width * 0.34, viewport.width * 0.34),
      y: clamp(this.current.y + deltaY, -viewport.height * 0.34, viewport.height * 0.34),
      scale,
    };
  };

  private setActiveCameraFromElement = (element: HTMLElement | null) => {
    if (!element?.closest) return;
    const camera = element.closest<HTMLElement>("[data-demo-camera-root]");
    const viewport = element.closest<HTMLElement>(".demo-viewport");
    if (camera) this.activeCameraRoot = camera;
    if (viewport && viewport !== this.activeViewport) {
      this.activeViewport = viewport;
      this.cachedViewportRect = null;
      this.cachedViewportElement = null;
    }
  };

  private isAmbientFollowDisabled = (element: HTMLElement | null) => {
    const viewport = element?.closest?.<HTMLElement>(".demo-viewport");
    return viewport?.dataset.demoFollow === "off";
  };

  private usesLocalCardFocus = (card: HTMLElement | null) => card?.dataset.demoCardFocus === "local";

  private applyFollowFromPointer = () => {
    if (this.isAmbientFollowDisabled(this.lastPointerTarget as HTMLElement | null)) {
      this.resetCamera(true);
      return;
    }

    const viewport = this.getViewportRect();
    const nx = (this.pointer.x - (viewport.left + viewport.width / 2)) / (viewport.width / 2);
    const ny = (this.pointer.y - (viewport.top + viewport.height / 2)) / (viewport.height / 2);

    this.target = {
      x: clamp(-nx * CAMERA.followStrength, -CAMERA.followStrength, CAMERA.followStrength),
      y: clamp(-ny * CAMERA.followStrength, -CAMERA.followStrength, CAMERA.followStrength),
      scale: CAMERA.followScale,
    };
  };

  private resetCamera = (animated: boolean) => {
    this.target = { x: 0, y: 0, scale: 1 };
    if (!animated) {
      this.current = { ...this.target };
      const camera = this.getCamera();
      camera?.style.setProperty("--demo-camera-x", "0px");
      camera?.style.setProperty("--demo-camera-y", "0px");
      camera?.style.setProperty("--demo-camera-scale", "1");
    }
  };

  private getViewportRect = (force = false) => {
    const viewport = this.getViewport();
    const now = performance.now();

    if (
      !force &&
      this.cachedViewportRect &&
      this.cachedViewportElement === viewport &&
      now - this.cachedViewportAt < CAMERA.rectCacheMs
    ) {
      return this.cachedViewportRect;
    }

    this.cachedViewportElement = viewport;
    this.cachedViewportRect = viewport.getBoundingClientRect();
    this.cachedViewportAt = now;
    return this.cachedViewportRect;
  };

  private forceFocusCurrentCard = () => {
    const target = this.lastPointerTarget as HTMLElement | null;
    const card = target?.closest?.<HTMLElement>("[data-demo-card]");
    if (card) this.focusCard(card);
  };

  private ensureOverlay = () => {
    if (document.querySelector(".demo-overlay")) return;
    const overlay = document.createElement("div");
    overlay.className = "demo-overlay";
    document.body.appendChild(overlay);
    this.removeOverlay = () => overlay.remove();
  };

  private handleKeydown = (event: KeyboardEvent) => {
    if (event.code === "Space") {
      event.preventDefault();
      if (this.paused) {
        this.resume();
      } else {
        this.pause();
      }
      return;
    }

    if (event.key.toLowerCase() === "r") {
      event.preventDefault();
      this.replay();
      return;
    }

    if (event.key.toLowerCase() === "f") {
      event.preventDefault();
      this.forceFocusCurrentCard();
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      this.exit();
    }
  };
}

export const demoController = new DemoController();
