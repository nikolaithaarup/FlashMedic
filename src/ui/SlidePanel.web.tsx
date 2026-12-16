import React, { Component, createRef } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { useReducedMotionPreference } from "./motion";
import { SLIDE_DURATION, type SlidePanelProps } from "./SlidePanel.types";

type Props = SlidePanelProps & { reduced: boolean };
type Snapshot = { node: HTMLElement; direction: number; transform: string; opacity: string; top: number } | null;

/**
 * One live React tree. The leaving page is an inert DOM picture, never a second
 * mounted lesson/question, so it cannot focus, handle input or write progress.
 * Navigation commits immediately; animation only observes that committed change.
 */
class WebSlidePanel extends Component<Props, Record<string, never>, Snapshot> {
  private viewport = createRef<View>();
  private current = createRef<View>();
  private overlay = createRef<View>();
  private animations: Animation[] = [];
  private observer: ResizeObserver | null = null;
  private width = 0;
  private reservedHeight = 0;

  private element = (ref: React.RefObject<View | null>) => ref.current as unknown as HTMLElement | null;

  private stop = () => {
    for (const animation of this.animations) {
      animation.onfinish = null;
      animation.cancel();
    }
    this.animations = [];
    this.element(this.overlay)?.replaceChildren();
  };

  private reserve = () => {
    const viewport = this.element(this.viewport), current = this.element(this.current);
    if (!viewport || !current) return;
    if (!this.props.reserveSpace) { viewport.style.minHeight = ""; return; }
    this.reservedHeight = Math.max(this.reservedHeight, current.offsetHeight);
    viewport.style.minHeight = `${this.reservedHeight}px`;
  };

  private resize = () => {
    this.stop();
    this.width = this.element(this.viewport)?.clientWidth ?? 0;
    this.reservedHeight = 0;
    this.reserve();
  };

  private visibility = () => { if (document.hidden) this.stop(); };

  componentDidMount() {
    const viewport = this.element(this.viewport), current = this.element(this.current);
    if (!viewport || !current) return;
    this.width = viewport.clientWidth;
    this.element(this.overlay)?.setAttribute("inert", "");
    this.reserve();
    if (typeof ResizeObserver !== "undefined") {
      this.observer = new ResizeObserver(() => {
        // Text may reflow vertically; only a width change invalidates travel.
        if (viewport.clientWidth !== this.width) this.resize();
        else this.reserve();
      });
      this.observer.observe(viewport);
      this.observer.observe(current);
    }
    window.addEventListener("resize", this.resize);
    document.addEventListener("visibilitychange", this.visibility);
  }

  getSnapshotBeforeUpdate(previous: Props): Snapshot {
    const current = this.element(this.current);
    if (!current || this.props.reduced || previous.reduced || previous.scope !== this.props.scope ||
      previous.identity === this.props.identity || previous.order === this.props.order || typeof current.animate !== "function") return null;
    const node = current.cloneNode(true) as HTMLElement;
    // Inert is supplemented by aria-hidden and non-focusable controls for older
    // webviews. Do not duplicate IDs, live regions or test selectors in the page.
    for (const element of [node, ...Array.from(node.querySelectorAll("*"))]) {
      element.removeAttribute("id");
      element.removeAttribute("data-testid");
      element.removeAttribute("aria-live");
      element.removeAttribute("autofocus");
      if (element.matches("a,button,input,textarea,select,[tabindex],[contenteditable]")) {
        element.setAttribute("tabindex", "-1");
        element.removeAttribute("href");
        element.removeAttribute("contenteditable");
      }
    }
    node.setAttribute("data-slide-snapshot", "true");
    node.setAttribute("aria-hidden", "true");
    node.setAttribute("inert", "");
    Object.assign(node.style, { position: "absolute", top: "0", left: "0", width: `${current.clientWidth}px`,
      height: `${current.offsetHeight}px`, pointerEvents: "none", userSelect: "none", margin: "0" });
    const appearance = getComputedStyle(current);
    return { node, direction: this.props.order > previous.order ? 1 : -1,
      transform: appearance.transform, opacity: appearance.opacity, top: current.getBoundingClientRect().top };
  }

  componentDidUpdate(previous: Props, _state: Record<string, never>, snapshot: Snapshot) {
    if (previous.scope !== this.props.scope) { this.stop(); this.reservedHeight = 0; }
    if (this.props.reduced) this.stop();
    this.reserve();
    if (!snapshot) return;
    this.stop();
    const current = this.element(this.current), overlay = this.element(this.overlay);
    if (!current || !overlay) return;
    // A small gap keeps adjacent pages visually distinct during the push.
    const travel = (current.clientWidth + 16) * snapshot.direction;
    snapshot.node.style.top = `${snapshot.top - current.getBoundingClientRect().top}px`;
    overlay.appendChild(snapshot.node);
    try {
      const options: KeyframeAnimationOptions = { duration: SLIDE_DURATION, easing: "cubic-bezier(.22,.61,.36,1)", fill: "both" };
      const incoming = current.animate([{ transform: `translateX(${travel}px)`, opacity: .7 }, { transform: "translateX(0px)", opacity: 1 }], options);
      this.animations = [incoming];
      const outgoing = snapshot.node.animate([{ transform: snapshot.transform, opacity: snapshot.opacity }, { transform: `translateX(${-travel}px)`, opacity: 0 }], options);
      this.animations.push(outgoing);
      incoming.onfinish = () => { if (this.animations[0] === incoming) this.stop(); };
    } catch { this.stop(); } // An unavailable animation engine must never block learning.
  }

  componentWillUnmount() {
    this.stop();
    this.observer?.disconnect();
    window.removeEventListener("resize", this.resize);
    document.removeEventListener("visibilitychange", this.visibility);
  }

  render() {
    return <View ref={this.viewport} testID={this.props.testID} style={[styles.viewport, this.props.style]}>
      <View ref={this.current} testID={this.props.testID + "-current"} style={[styles.current, this.props.contentStyle]}>{this.props.children}</View>
      <View ref={this.overlay} aria-hidden pointerEvents="none" style={styles.overlay} />
    </View>;
  }
}

export function SlidePanel(props: SlidePanelProps) {
  const reduced = useReducedMotionPreference();
  return <WebSlidePanel {...props} reduced={reduced} />;
}

const styles = StyleSheet.create({
  // Clip horizontal travel, not vertical reflow or keyboard focus outlines.
  viewport: { minWidth: 0, position: "relative", overflowX: "clip", overflowY: "visible", overflowClipMargin: "4px", isolation: "isolate" } as ViewStyle,
  current: { minWidth: 0, width: "100%" },
  overlay: { ...StyleSheet.absoluteFillObject, overflowX: "clip", overflowY: "visible", pointerEvents: "none" } as ViewStyle,
});
