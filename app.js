
(() => {
  const root = document.getElementById("editor-root");
  if (!root) return;

  const page = document.body.dataset.page || "text";
  const isSticker = page === "sticker";
  const isRoast = page === "roast";

  const fonts = [
    "Arial","Impact","Georgia","Verdana","Tahoma","Trebuchet MS",
    "Courier New","Comic Sans MS","Times New Roman","Inter",
    "Arial Black","Lucida Console","Palatino Linotype","Garamond",
    "Bookman","Century Gothic","Franklin Gothic Medium","Gill Sans",
    " system-ui","monospace","cursive","fantasy","serif",
    "sans-serif","Helvetica","Brush Script MT","Copperplate",
    "Lucida Sans","Segoe UI","Consolas"
  ];

  const effects = [
    "none","pulse","bounce","shake","fade","zoom","slide",
    "rotate","wave","flash","swing","pop","float","glow",
    "rubber","jello","tada","heartbeat","wobble","flip",
    "light-speed","swing-left","swing-right","up-down","blink"
  ];

  root.innerHTML = `
    <div class="editor-layout">
      <section class="preview-panel">
        <div class="panel-heading">LIVE PREVIEW</div>
        <div class="canvas-wrap">
          <canvas id="preview" width="600" height="400"></canvas>
        </div>
        <p class="credit">Export credit: @mutahirkhan12 | Join among us pakistan for custom GIF</p>
        <div class="button-row">
          <button class="action-btn" id="download-gif">Download GIF</button>
          <button class="secondary-btn" id="download-png">Download PNG</button>
        </div>
        <p class="status" id="status" aria-live="polite"></p>
      </section>

      <section class="controls-panel">
        <div class="panel-heading">CUSTOMIZE YOUR DESIGN</div>

        ${isSticker ? `
          <div class="control">
            <label>Choose from your GIF library</label>
            <div id="library" class="library-grid">Loading library…</div>
            <label>Or upload your own image/GIF</label>
            <input id="upload" type="file" accept="image/*">
          </div>` : ""}

        <div class="control">
          <label>Your text</label>
          <textarea id="caption">${isRoast ? "Oye hoye! Kya scene hai?" : "YOUR TEXT HERE"}</textarea>
        </div>

        <div class="control">
          <label>Font</label>
          <select id="font">${fonts.map(f=>`<option>${f.trim()}</option>`).join("")}</select>
        </div>

        <div class="control-row">
          <div class="control">
            <label>Text colour</label><input type="color" id="color" value="#ffffff">
          </div>
          <div class="control">
            <label>Outline colour</label><input type="color" id="outline" value="#000000">
          </div>
        </div>

        <div class="control">
          <label>Animation effect</label>
          <select id="effect">${effects.map(e=>`<option value="${e}">${e.replaceAll("-"," ")}</option>`).join("")}</select>
        </div>

        <div class="control">
          <label>Text size: <span id="size-value">42</span> px</label>
          <input type="range" id="size" min="12" max="100" value="42">
        </div>

        <div class="control">
          <label>Horizontal position: <span id="x-value">50</span>%</label>
          <input type="range" id="pos-x" min="0" max="100" value="50">
        </div>

        <div class="control">
          <label>Vertical position: <span id="y-value">78</span>%</label>
          <input type="range" id="pos-y" min="0" max="100" value="78">
        </div>

        <div class="control-row">
          <div class="control">
            <label>Outline width</label>
            <input type="range" id="stroke" min="0" max="12" value="3">
          </div>
          <div class="control">
            <label>Animation speed</label>
            <input type="range" id="speed" min="1" max="10" value="5">
          </div>
        </div>

        <div class="control">
          <label>Background colour (text-only mode)</label>
          <input type="color" id="background" value="#251044">
        </div>

        <div class="button-row">
          <button class="secondary-btn" id="reset">Reset editor</button>
        </div>
      </section>
    </div>
  `;

  const $ = id => document.getElementById(id);
  const canvas = $("preview");
  const ctx = canvas.getContext("2d");
  const state = {
    image: null,
    imageIsGif: false,
    frame: 0,
    drag: false
  };

  function values() {
    return {
      text: $("caption").value,
      font: $("font").value,
      color: $("color").value,
      outline: $("outline").value,
      effect: $("effect").value,
      size: Number($("size").value),
      x: Number($("pos-x").value) / 100,
      y: Number($("pos-y").value) / 100,
      stroke: Number($("stroke").value),
      speed: Number($("speed").value),
      background: $("background").value
    };
  }

  function draw(time = 0) {
    const v = values();
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0,0,w,h);

    if (state.image) {
      const iw = state.image.naturalWidth || state.image.width;
      const ih = state.image.naturalHeight || state.image.height;
      const scale = Math.min(w/iw,h/ih);
      const dw = iw*scale, dh = ih*scale;
      ctx.drawImage(state.image,(w-dw)/2,(h-dh)/2,dw,dh);
    } else {
      ctx.fillStyle = v.background;
      ctx.fillRect(0,0,w,h);
      ctx.fillStyle = "rgba(255,255,255,.06)";
      ctx.font = "bold 100px Arial";
      ctx.textAlign = "center";
      ctx.fillText("GIF",w/2,h/2+30);
    }

    let x = w*v.x, y = h*v.y;
    const t = time / 1000 * v.speed;
    let scale = 1, rotation = 0, dx = 0, dy = 0, alpha = 1;

    switch(v.effect) {
      case "pulse": scale = 1 + Math.sin(t*3)*.12; break;
      case "bounce": dy = -Math.abs(Math.sin(t*2))*22; break;
      case "shake": dx = Math.sin(t*15)*8; break;
      case "fade": alpha = .35 + (Math.sin(t*2)+1)*.325; break;
      case "zoom": scale = .7 + (Math.sin(t*2)+1)*.2; break;
      case "slide": dx = Math.sin(t*2)*35; break;
      case "rotate": rotation = Math.sin(t)*.12; break;
      case "wave": dy = Math.sin(t*3)*13; break;
      case "flash": alpha = Math.sin(t*5)>0 ? 1 : .35; break;
      case "swing": rotation = Math.sin(t*2)*.16; break;
      case "pop": scale = .85 + Math.abs(Math.sin(t*2))*.25; break;
      case "float": dy = Math.sin(t*2)*18; break;
      case "glow": break;
      case "rubber": scale = 1 + Math.sin(t*4)*.08; break;
      case "jello": dx = Math.sin(t*4)*5; break;
      case "tada": rotation = Math.sin(t*3)*.1; scale=1+Math.sin(t*3)*.08; break;
      case "heartbeat": scale=1+Math.pow(Math.max(0,Math.sin(t*3)),8)*.22; break;
      case "wobble": rotation=Math.sin(t*5)*.12; break;
      case "flip": scale=Math.max(.1,Math.abs(Math.cos(t*2))); break;
      case "light-speed": dx=Math.sin(t*4)*18; break;
      case "swing-left": rotation=Math.sin(t*2)*.2; break;
      case "swing-right": rotation=-Math.sin(t*2)*.2; break;
      case "up-down": dy=Math.sin(t*3)*25; break;
      case "blink": alpha=Math.sin(t*4)>0 ? 1 : .15; break;
    }

    ctx.save();
    ctx.translate(x+dx,y+dy);
    ctx.rotate(rotation);
    ctx.scale(scale,scale);
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${v.size}px "${v.font}"`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = v.stroke;
    ctx.strokeStyle = v.outline;
    ctx.fillStyle = v.color;

    const lines = v.text.split("\n").slice(0,5);
    const lineHeight = v.size*1.2;
    const startY = -((lines.length-1)*lineHeight)/2;
    lines.forEach((line,i) => {
      const yy = startY+i*lineHeight;
      if (v.stroke > 0) ctx.strokeText(line,w/2-x,yy);
      ctx.fillText(line,w/2-x,yy);
    });
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = .5;
    ctx.fillStyle = "#ffffff";
    ctx.font = "10px Arial";
    ctx.textAlign = "right";
    ctx.fillText("@mutahirkhan12 | Join among us pakistan for custom GIF",w-8,h-9);
    ctx.restore();
  }

  let start = performance.now();
  function animate(now) {
    draw(now-start);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);

  ["caption","font","color","outline","effect","size","pos-x","pos-y","stroke","speed","background"]
    .forEach(id => $(id).addEventListener("input", () => {
      if(id==="size") $("size-value").textContent=$("size").value;
      if(id==="pos-x") $("x-value").textContent=$("pos-x").value;
      if(id==="pos-y") $("y-value").textContent=$("pos-y").value;
    }));

  $("reset").addEventListener("click", () => {
    $("caption").value = "YOUR TEXT HERE";
    $("font").selectedIndex = 0;
    $("color").value = "#ffffff";
    $("outline").value = "#000000";
    $("effect").value = "none";
    $("size").value = 42;
    $("pos-x").value = 50;
    $("pos-y").value = 78;
    $("stroke").value = 3;
    $("speed").value = 5;
    $("background").value = "#251044";
    $("size-value").textContent = "42";
    $("x-value").textContent = "50";
    $("y-value").textContent = "78";
  });

  function loadImage(file) {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      state.image = img;
      state.imageIsGif = file.type === "image/gif";
      setStatus(state.imageIsGif
        ? "GIF selected. Preview uses its first displayed frame; export captures the canvas animation."
        : "Image loaded successfully.");
    };
    img.onerror = () => setStatus("Could not load this image.");
    img.src = url;
  }

  function setStatus(message) {
    $("status").textContent = message;
  }

  if (isSticker) {
    $("upload").addEventListener("change", e => loadImage(e.target.files[0]));
    fetch("assets/library.json")
      .then(r => { if(!r.ok) throw new Error("No library file"); return r.json(); })
      .then(items => {
        const lib = $("library");
        lib.innerHTML = "";
        items.forEach(item => {
          const el = document.createElement("button");
          el.className = "library-item";
          el.type = "button";
          const img = document.createElement("img");
          img.src = item.src;
          img.alt = item.name || "Sticker";
          const label = document.createElement("span");
          label.textContent = item.name || "Sticker";
          el.append(img,label);
          el.addEventListener("click", async () => {
            try {
              const response = await fetch(item.src);
              const blob = await response.blob();
              loadImage(new File([blob], item.name || "sticker", {type:blob.type}));
            } catch {
              const img2 = new Image();
              img2.crossOrigin = "anonymous";
              img2.onload = () => { state.image = img2; };
              img2.src = item.src;
              setStatus("Selected library image.");
            }
          });
          lib.appendChild(el);
        });
      })
      .catch(() => {
        $("library").textContent = "Add your GIF/image paths to assets/library.json to show your collection here.";
      });
  }

  canvas.addEventListener("pointerdown", e => {
    state.drag = true;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointerup", () => state.drag=false);
  canvas.addEventListener("pointermove", e => {
    if(!state.drag) return;
    const rect=canvas.getBoundingClientRect();
    $("pos-x").value=Math.max(0,Math.min(100,((e.clientX-rect.left)/rect.width)*100));
    $("pos-y").value=Math.max(0,Math.min(100,((e.clientY-rect.top)/rect.height)*100));
    $("x-value").textContent=$("pos-x").value;
    $("y-value").textContent=$("pos-y").value;
  });

  $("download-png").addEventListener("click", () => {
    draw(0);
    canvas.toBlob(blob => {
      if(!blob) return setStatus("PNG export failed.");
      const url=URL.createObjectURL(blob);
      download(url,"among-us-pakistan.png");
      URL.revokeObjectURL(url);
      setStatus("PNG downloaded.");
    },"image/png");
  });

  $("download-gif").addEventListener("click", () => {
    if(typeof GIF === "undefined") return setStatus("GIF library did not load. Check your internet connection.");
    const button=$("download-gif");
    button.disabled=true;
    setStatus("Creating GIF… please wait.");
    try {
      const gif = new GIF({
        workers:2,
        quality:10,
        width:canvas.width,
        height:canvas.height,
        workerScript:"https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.worker.js"
      });
      const duration=2000, frameDelay=100;
      for(let t=0;t<duration;t+=frameDelay) {
        draw(t);
        gif.addFrame(ctx,{copy:true,delay:frameDelay});
      }
      gif.on("finished", blob => {
        const url=URL.createObjectURL(blob);
        download(url,"among-us-pakistan.gif");
        setTimeout(()=>URL.revokeObjectURL(url),3000);
        button.disabled=false;
        setStatus("GIF downloaded successfully.");
      });
      gif.on("abort", () => {
        button.disabled=false;
        setStatus("GIF export was cancelled.");
      });
      gif.render();
    } catch(error) {
      button.disabled=false;
      setStatus("GIF export error: "+error.message);
    }
  });

  function download(url,name) {
    const a=document.createElement("a");
    a.href=url;
    a.download=name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
})();
