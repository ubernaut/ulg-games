var e=!1;function t({mode:t=`fps`,container:n=document.body,actions:r=[],onMove:i=null,onLook:a=null}={}){if(typeof document>`u`||!n)return{setVisible(){},getMove:()=>({x:0,y:0}),dispose(){}};(function(){if(e||typeof document>`u`)return;e=!0;let t=document.createElement(`style`);t.id=`ulg-touch-controls-css`,t.textContent=`
    .ulg-touch-toggle {
      position: fixed;
      left: 12px;
      bottom: 12px;
      z-index: 45;
      background: rgba(12, 18, 28, 0.72);
      color: #cfe0f5;
      border: 1px solid rgba(130, 170, 220, 0.35);
      border-radius: 8px;
      padding: 5px 10px;
      font: 600 11px/1.2 ui-sans-serif, system-ui, sans-serif;
      backdrop-filter: blur(8px);
      cursor: pointer;
    }
    .ulg-touch-root {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 40;
      display: none;
      user-select: none;
      touch-action: none;
    }
    .ulg-touch-root.visible { display: block; }
    .ulg-touch-stick {
      position: absolute;
      left: 22px;
      bottom: 58px;
      width: 112px;
      height: 112px;
      border-radius: 50%;
      background: rgba(14, 22, 34, 0.42);
      border: 1.5px solid rgba(140, 190, 245, 0.45);
      pointer-events: auto;
      touch-action: none;
    }
    .ulg-touch-knob {
      position: absolute;
      left: 34px;
      top: 34px;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: rgba(120, 185, 255, 0.55);
      border: 1px solid rgba(220, 240, 255, 0.75);
      pointer-events: none;
      transform: translate(0, 0);
    }
    .ulg-touch-look {
      position: absolute;
      right: 0;
      top: 22%;
      width: 46vw;
      height: 56vh;
      pointer-events: auto;
      touch-action: none;
    }
    .ulg-touch-actions {
      position: absolute;
      right: 18px;
      bottom: 58px;
      display: flex;
      flex-wrap: wrap;
      justify-content: flex-end;
      gap: 8px;
      max-width: 210px;
      pointer-events: auto;
    }
    .ulg-touch-btn {
      min-width: 58px;
      height: 44px;
      padding: 0 12px;
      border-radius: 10px;
      border: 1px solid rgba(145, 195, 250, 0.45);
      background: rgba(16, 26, 40, 0.68);
      color: #e8f1fb;
      font: 700 12px/1 ui-sans-serif, system-ui, sans-serif;
      backdrop-filter: blur(8px);
      touch-action: none;
    }
    .ulg-touch-btn:active {
      background: rgba(68, 148, 255, 0.78);
    }
  `,document.head.appendChild(t)})();let o=!!(window.matchMedia?.(`(pointer: coarse)`)?.matches||navigator.maxTouchPoints>1),s=document.createElement(`div`);s.className=`ulg-touch-root${o?` visible`:``}`,n.appendChild(s);let c=document.createElement(`button`);c.type=`button`,c.className=`ulg-touch-toggle`,c.textContent=o?`Hide Touch`:`Touch UI`,c.addEventListener(`click`,()=>u(!o)),n.appendChild(c);let l={x:0,y:0};if(t===`fps`){let e=document.createElement(`div`);e.className=`ulg-touch-stick`;let t=document.createElement(`div`);t.className=`ulg-touch-knob`,e.appendChild(t),s.appendChild(e);let n=null,r=(n,r)=>{let a=e.getBoundingClientRect(),o=a.left+a.width*.5,s=a.top+a.height*.5,c=n-o,u=r-s,d=Math.hypot(c,u);d>34&&(c=c/d*34,u=u/d*34),t.style.transform=`translate(${c}px, ${u}px)`,l.x=c/34,l.y=-u/34,i?.({x:l.x,y:l.y})},o=()=>{n=null,t.style.transform=`translate(0, 0)`,l.x=0,l.y=0,i?.({x:0,y:0})};e.addEventListener(`pointerdown`,t=>{n=t.pointerId,e.setPointerCapture?.(t.pointerId),r(t.clientX,t.clientY)}),e.addEventListener(`pointermove`,e=>{e.pointerId===n&&r(e.clientX,e.clientY)}),e.addEventListener(`pointerup`,e=>{e.pointerId===n&&o()}),e.addEventListener(`pointercancel`,o);let c=document.createElement(`div`);c.className=`ulg-touch-look`,s.appendChild(c);let u=null,d=0,f=0;c.addEventListener(`pointerdown`,e=>{u=e.pointerId,d=e.clientX,f=e.clientY,c.setPointerCapture?.(e.pointerId)}),c.addEventListener(`pointermove`,e=>{if(e.pointerId!==u)return;let t=e.clientX-d,n=e.clientY-f;d=e.clientX,f=e.clientY,a?.({dx:t,dy:n})});let p=e=>{e.pointerId===u&&(u=null)};c.addEventListener(`pointerup`,p),c.addEventListener(`pointercancel`,p)}if(r.length>0){let e=document.createElement(`div`);e.className=`ulg-touch-actions`;for(let t of r){let n=document.createElement(`button`);n.type=`button`,n.className=`ulg-touch-btn`,n.textContent=t.label,t.onPress&&n.addEventListener(`pointerdown`,e=>{e.preventDefault(),t.onPress()}),t.onRelease&&(n.addEventListener(`pointerup`,()=>t.onRelease()),n.addEventListener(`pointercancel`,()=>t.onRelease())),e.appendChild(n)}s.appendChild(e)}function u(e){o=!!e,s.classList.toggle(`visible`,o),c.textContent=o?`Hide Touch`:`Touch UI`}return{setVisible:u,isVisible:()=>o,getMove:()=>({x:l.x,y:l.y}),dispose:function(){s.remove(),c.remove()}}}export{t};