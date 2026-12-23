export const css = `
:host{color:#fff2d9;font:16px/1.45 "Noto Sans Local",sans-serif}
*{box-sizing:border-box}button{font:inherit;cursor:pointer;color:inherit;border:1px solid #efc78478;border-radius:5px;background:#1e1812bd;padding:9px 17px;min-height:43px}
button:hover,button:focus-visible{outline:2px solid #ffe290;outline-offset:2px}
.primary{background:#f3c16c;color:#321d10;border-color:#ffe5aa;font-weight:bold}
dialog{position:fixed;inset:0;padding:0;max-width:none;max-height:none;width:100%;height:100%;margin:0;border:0;color:inherit;overflow:auto;background:#1d120c}
dialog::backdrop{background:#140e09}
main{min-height:100%;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;padding:14px;background:radial-gradient(ellipse at 50% 40%,#55260655,#160d08eb 82%),url("assets/survey/desk.jpg") center/cover}
h1{font:normal clamp(24px,4.6vh,43px) Macondo,serif;margin:0;text-align:center;color:#ffdf9c}
small{letter-spacing:.2em;text-transform:uppercase;color:#eac184;font-size:11px;font-weight:bold}p{margin:0;text-align:center;max-width:62ch;text-wrap:balance}
nav{display:flex;gap:9px;flex-wrap:wrap;justify-content:center}
.sheet{width:min(94vw,90vh,880px);position:relative;filter:drop-shadow(2px 6px 10px #15080099)}
svg{display:block;width:100%;touch-action:none;user-select:none}
.sheet button{position:absolute;border-radius:100%;width:clamp(44px,7vw,67px);height:auto;aspect-ratio:1;background:#e8a54015;border:2px dashed #68210a;transform:translate(-50%,-50%)}
.sheet button:hover,.sheet button:focus-visible{background:#fdd27861;outline-color:#913414}
#stage{background:radial-gradient(ellipse,#f7d798,#bd782b);border-block:8px double #632710;display:flex;width:min(95vw,118vh,980px);height:min(49vh,50vw);align-items:flex-end;justify-content:space-evenly;box-shadow:0 0 55px #ffb13630;overflow:hidden}
#stage i{background-size:auto 100%;display:block;mix-blend-mode:multiply;background-repeat:no-repeat}
#caption{font:clamp(20px,3.8vh,33px)/1.28 Macondo,serif;min-height:2.65em;max-width:44ch;white-space:pre-line}
#lamp{font-size:clamp(20px,3.7vh,34px);font-family:Macondo,serif;max-width:28ch}
input{accent-color:#f4c478;width:min(76vw,580px)}
@media(max-width:580px){main{padding:12px 0;gap:16px}p,nav,h1{padding-inline:10px}button{font-size:14px;padding:7px 12px}.sheet{width:99vw}p{font-size:15px}}
@media(max-height:520px) and (min-aspect-ratio: 6/5){main{display:grid;grid-template-columns:60% 38%;grid-template-rows:auto auto auto auto auto;gap:5px;padding:8px;justify-items:center;align-content:center}.sheet,#stage{width:min(56vw,137vh);grid-row:1/6;grid-column:1}#stage{height:62vh}main:not(:has(.sheet,#stage)){display:flex}button{font-size:13px;padding:5px 9px;min-height:36px}nav{gap:5px}p{font-size:14px}input{width:94%}small{font-size:9px}#caption{font-size:18px}}
`;
