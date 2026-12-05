(()=>{const PAPER={letter:['8.5in','11in'],a4:['210mm','297mm'],legal:['8.5in','14in']};const CSS_LENGTH=/^\d+(\.\d+)?(px|in|mm|cm|pt|pc)$/;const safeLen=(v,fb)=>CSS_LENGTH.test((v||'').trim())?v.trim():fb;const stylesheet=`
    :host {
      position: relative;
      display: block;
      min-height: 100vh;
      background: #ece8dd;
      padding: 48px 24px;
      box-sizing: border-box;
      font-family: -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif;
      --doc-page-w: 8.5in;
      --doc-page-h: 11in;
      --doc-page-margin: 0.75in;
      --doc-hdr-h: 0px;
      --doc-ftr-h: 0px;
    }
    .sheet {
      width: var(--doc-page-w);
      margin: 0 auto;
      background: #fff;
      box-shadow: 0 2px 14px rgba(20, 20, 19, 0.12);
      border-radius: 2px;
      box-sizing: border-box;
      padding: var(--doc-page-margin);
    }
    .frame { width: 100%; border-collapse: collapse; }
    .frame td, .frame th { padding: 0; text-align: left; font-weight: inherit; }
    .hdr-space { height: var(--doc-hdr-h); }
    .ftr-space { height: var(--doc-ftr-h); }
    ::slotted([slot="header"]),
    ::slotted([slot="footer"]) { display: block; box-sizing: border-box; }
    @media print {
      :host { background: none; padding: 0; min-height: 0; }
      .sheet {
        width: auto; margin: 0; box-shadow: none; border-radius: 0;
        padding: 0 var(--doc-page-margin);
      }
      /* The thead/tfoot spacers repeat on every page, so they carry the
       * vertical page margin (which the sheet's own padding cannot, since
       * that padding is consumed once on the first/last page). The running
       * header/footer are fixed inside that band. */
      .hdr-space { height: max(var(--doc-page-margin), calc(var(--doc-hdr-h) + 0.35in)); }
      .ftr-space { height: max(var(--doc-page-margin), calc(var(--doc-ftr-h) + 0.35in)); }
      ::slotted([slot="header"]) {
        position: fixed; top: 0; left: 0; right: 0; margin: 0;
        padding: calc(var(--doc-page-margin) * 0.45) var(--doc-page-margin) 0;
      }
      ::slotted([slot="footer"]) {
        position: fixed; bottom: 0; left: 0; right: 0; margin: 0;
        padding: 0 var(--doc-page-margin) calc(var(--doc-page-margin) * 0.45);
      }
    }
  `;class DocPage extends HTMLElement{static get observedAttributes(){return['size','width','height','margin'];}constructor(){super();this._root=this.attachShadow({mode:'open'});this._mo=typeof MutationObserver==='function'?new MutationObserver(()=>this._scheduleMeasure()):null;}get pageWidth(){const named=PAPER[(this.getAttribute('size')||'').toLowerCase()];return safeLen(this.getAttribute('width'),named?named[0]:PAPER.letter[0]);}get pageHeight(){const named=PAPER[(this.getAttribute('size')||'').toLowerCase()];return safeLen(this.getAttribute('height'),named?named[1]:PAPER.letter[1]);}get pageMargin(){return safeLen(this.getAttribute('margin'),'0.75in');}connectedCallback(){if(!this._sheet)this._render();this._syncSize();this._syncPrintPageRule();this._ensureTextWrapDefaults();if(this._mo)this._mo.observe(this,{subtree:true,childList:true,characterData:true,attributes:true});this._onResize=()=>this._scheduleMeasure();window.addEventListener('resize',this._onResize);if(document.fonts&&document.fonts.ready){document.fonts.ready.then(()=>this._scheduleMeasure());}this._scheduleMeasure();}disconnectedCallback(){window.removeEventListener('resize',this._onResize);if(this._mo)this._mo.disconnect();if(this._raf){cancelAnimationFrame(this._raf);this._raf=null;}if(!document.querySelector('doc-page')){['doc-page-print','doc-page-text-wrap'].forEach(id=>{const tag=document.getElementById(id);if(tag)tag.remove();});}}attributeChangedCallback(){if(!this._sheet)return;this._syncSize();this._syncPrintPageRule();this._scheduleMeasure();}_render(){this._root.innerHTML=`
        <style>${stylesheet}</style>
        <style id="vars"></style>
        <div class="sheet" data-screen-label="Document">
          <table class="frame" role="presentation">
            <thead><tr><th><div class="hdr-space"><slot name="header"></slot></div></th></tr></thead>
            <tbody><tr><td class="body"><slot></slot></td></tr></tbody>
            <tfoot><tr><td><div class="ftr-space"><slot name="footer"></slot></div></td></tr></tfoot>
          </table>
        </div>`;this._sheet=this._root.querySelector('.sheet');this._vars=this._root.getElementById('vars');}_syncSize(hdrH,ftrH){this._vars.textContent=':host{'+'--doc-page-w:'+this.pageWidth+';'+'--doc-page-h:'+this.pageHeight+';'+'--doc-page-margin:'+this.pageMargin+';'+'--doc-hdr-h:'+(hdrH||0)+'px;'+'--doc-ftr-h:'+(ftrH||0)+'px}';}_syncPrintPageRule(){const id='doc-page-print';let tag=document.getElementById(id);if(!tag){tag=document.createElement('style');tag.id=id;}document.head.appendChild(tag);tag.textContent='@page { size: '+this.pageWidth+' '+this.pageHeight+'; margin: 0; } '+'@media print { html, body { margin: 0 !important; padding: 0 !important; background: none !important; height: auto !important; overflow: visible !important; } '+'h1,h2,h3,h4,h5,h6 { break-after: avoid; } '+'figure,pre,blockquote,img,svg,tr { break-inside: avoid; } '+'p,li { orphans: 3; widows: 3; } '+'* { -webkit-print-color-adjust: exact; print-color-adjust: exact; } '+'*, *::before, *::after { animation-delay: -99s !important; animation-duration: .001s !important; '+'animation-iteration-count: 1 !important; animation-fill-mode: both !important; '+'animation-play-state: running !important; transition-duration: 0s !important; } }';}_ensureTextWrapDefaults(){if(document.getElementById('doc-page-text-wrap'))return;const tag=document.createElement('style');tag.id='doc-page-text-wrap';tag.setAttribute('data-omelette-injected','');tag.textContent=':where(h1,h2,h3,h4,h5,h6){text-wrap:balance}'+':where(p,li,blockquote,figcaption){text-wrap:pretty}';document.head.appendChild(tag);}_scheduleMeasure(){if(this._raf)return;this._raf=requestAnimationFrame(()=>{this._raf=null;this._measure();});}_measure(){const hdr=this.querySelector(':scope > [slot="header"]');const ftr=this.querySelector(':scope > [slot="footer"]');this._syncSize(hdr?hdr.offsetHeight:0,ftr?ftr.offsetHeight:0);}}if(!customElements.get('doc-page')){customElements.define('doc-page',DocPage);}})();