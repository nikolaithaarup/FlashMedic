import { ColorTokens as C } from "../../../constants/theme";
export const css = `
.fmSkills, .fmActions {
  box-sizing:border-box; width:100%; margin:0 auto; color:${C.text.secondary};
  font: 16px/1.43 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  --mint:${C.accent.focus}; --divider:${C.border.divider};
}
.fmSkills.focused,.fmActions { max-width:650px }
.fmSkills .stage:focus{ outline:none }
.fmSkills .stage { overflow-wrap:anywhere }
.fmSkills .draft { font-size:12px; font-weight:650; color:#ffd58b }
.fmSkills :is(h2,h3,p,ul) {margin:0 0 12px}
.fmSkills h2 { font-size:clamp(18px,2.1vw,22px);line-height:1.32; color:#f8fcff;letter-spacing:-.3px;font-weight:650 }
.fmSkills h3 { font-size:14px; color:var(--mint); margin:16px 0 4px }
.fmSkills p {max-width:65ch}
.fmSkills small,.fmSkills .muted,.fmSkills .note {display:block; font-size:14px; color:#b8cbd3; font-weight:400; margin-bottom:9px}
.fmSkills small { font-size:13px;margin:3px 0 0 }
.fmSkills .scene,.fmSkills .review { padding-left:12px; border-left:3px solid var(--mint); margin-bottom:14px; color:#d5e5ea }
.fmSkills .review {border-color:#f4c572}
.fmSkills .review p { margin:2px 0 }
.fmSkills .note {margin:16px 0 0; font-size:13px}
.fmSkills ul {padding-left:20px}
.fmSkills li {padding:3px 0}
.fmSkills summary,.fmSkills a,.fmSkills button.link {color:var(--mint); font-weight:600; cursor:pointer}
.fmSkills details {margin-top:12px; border-top:1px solid var(--divider); font-size:14px}
.fmSkills summary {padding:12px 0;box-sizing:border-box;min-height:44px}
.fmSkills :is(.group,.station,.resume,.link,.choices button,.choices label) {
  display:flex; align-items:center; gap:12px; font:inherit; width:100%; min-height:48px;
  cursor:pointer; padding:11px 12px; background:transparent; color:inherit; text-align:left;
  border:0; border-radius:0; box-sizing:border-box; line-height:1.3;
}
.fmSkills .groups {display:grid; grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:10px; align-items:start}
.fmSkills section, .fmSkills .choices { border:1px solid var(--divider); border-radius:15px; background:rgba(6,24,33,.52); }
.fmSkills button.group {min-height:70px; color:white; font-weight:600}
.fmSkills button.station,.fmSkills .choices > :is(button,label)+:is(button,label) {border-top:1px solid var(--divider)}
.fmSkills :is(.group,.station) span:nth-child(2) {flex:1}
.fmSkills :is(.group,.station) > span:last-child,.fmSkills button.resume span{color:var(--mint); font-size:24px}
.fmSkills button.resume { padding:0; font-weight:600; color:var(--mint); justify-content:space-between; margin-bottom:10px }
.fmSkills .actions {display:grid;gap:8px;margin-top:18px}
.fmSkills button.link { justify-content:center; font-size:15px }
.fmSkills button.link:disabled {color:#b4bdc1;cursor:default}
.fmSkills .choices > :is(button,label) {font-size:15px}
.fmSkills .choices > :first-child {border-top-left-radius:14px; border-top-right-radius:14px}
.fmSkills .choices > :last-child {border-bottom-left-radius:14px; border-bottom-right-radius:14px}
.fmSkills .choices :is(button[aria-pressed=true],label:has(:checked)),.fmSkills button.group[aria-expanded=true]{ background:rgba(35,196,185,.13);color:var(--mint) }
.fmSkills button.group {border-radius:14px}
.fmSkills .box, .fmSkills [type=checkbox] { width:21px;height:21px;flex-shrink:0; box-sizing:border-box; margin:0; accent-color:var(--mint) }
.fmSkills .box {display:grid;place-items:center; border:1.5px solid #8da6b1; border-radius:5px; font-size:14px; font-weight:700}
.fmSkills [aria-pressed=true] .box {border-color:var(--mint);background:var(--mint);color:#082633}
.fmSkills .round {border-radius:50%}
.fmSkills .matches label, .fmSkills .field {display:block; font-size:15px;font-weight:600;margin-bottom:12px}
.fmSkills select, .fmSkills .field input {display:block; color:white; background:#0b2630; border:1px solid #658492; border-radius:10px;
  font:inherit; font-size:16px; font-weight:400; padding:8px; width:100%; min-height:46px; margin-top:4px;box-sizing:border-box}
.fmSkills .matchValue {position:relative;display:block;margin-top:4px}
.fmSkills .selection {display:block;border:1px solid #658492;padding:11px 32px 11px 9px;
  min-height:46px;box-sizing:border-box;font-size:16px;line-height:1.35;font-weight:400;border-radius:10px;color:var(--mint); background:#0b2630}
.fmSkills .selection:after {content:"⌄";position:absolute;right:11px;top:10px}
.fmSkills .matchValue select {position:absolute;inset:0;opacity:0;height:100%;margin:0;cursor:pointer}
.fmSkills .matchValue:focus-within {outline:3px solid var(--mint);border-radius:10px}
.fmSkills .feedback h2{color:var(--mint)}
.fmSkills .miss h2 {color:#ffce85}
.fmSkills .stage > [role=img],.fmSkills .stage > [role=group] { margin:8px auto 12px;max-width:470px }
.fmSkills .sr {position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.fmActions {display:flex;gap:8px; padding:10px 0 12px}
.fmActions > * {min-width:0}
body:has([data-testid="pwa-banner"]) .fmActions,
body:has([data-testid="pwa-banner"]):not(:has(.fmActions)) .fmSkills {padding-bottom:calc(82px + env(safe-area-inset-bottom))}
.fmSkills :is(button,summary,label,input,select,a):focus-visible {outline:3px solid var(--mint);outline-offset:1px;position:relative;z-index:2}
@media (hover:hover) { .fmSkills :is(button,.choices label):hover {background-color:rgba(94,234,212,.08)} }
@media (max-width:370px) {
  .fmSkills {font-size:15px}
  .fmSkills button.group {font-size:15px;min-height:58px}
  .fmSkills .groups {gap:6px}
  .fmSkills .choices > :is(button,label) {gap:9px;padding:9px}
  .fmActions > * {padding-left:9px!important;padding-right:9px!important}
}
`;
