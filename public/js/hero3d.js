/* A real photo in 3D. Every pixel of the garage photo has a distance (hero-map), so the
   camera can move through it and the headline can stand on the floor behind the car.
   hero-map channels: red = distance (bright is near), green = the car, blue = light tubes and lamps. */
window.Hero3D = function (canvas, title, accent) {
  var gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl || !window.HERO || !window.gsap) return null;
  var IW = 1527, IH = 789, root = document.documentElement;
  var VS = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}";
  var FS = [
    "precision highp float;varying vec2 v;uniform sampler2D P,M,T,B,F;uniform vec2 res,cam,ptr;uniform vec3 red;uniform float fit,top,zoom,scan,lamp,tube,text,tY,tH,tW,time;",
    // F: red = distance of the garage, green = where the car hides it, blue = distance of the car
    "vec3 K(vec2 u){return texture2D(F,clamp(u,.002,.998)).rgb;}",
    // where a screen point lands at distance d, after the camera moved by cam and zoom
    "vec2 at(vec2 s,float d){vec2 c=vec2(.49,.47);float z=1.+zoom*(.10+d*.95);return c+(s-c)/z-cam*(d-.36);}",
    "void main(){",
    " vec2 s=vec2((v.x-.5)*res.x/fit+.49,(v.y*res.y-top)/(fit*" + (IH / IW).toFixed(5) + "));",
    // walk from near to far until the ray meets the photo's surface
    " float d=1.,st=1./26.;vec2 u=at(s,d);for(int i=0;i<26;i++){if(K(u).r>=d)break;d-=st;u=at(s,d);}",
    " float a=d,b=d+st;for(int i=0;i<6;i++){float n=(a+b)*.5;if(K(at(s,n)).r>=n)a=n;else b=n;}d=max(a,0.);u=at(s,d);",
    " float hid=smoothstep(.05,.5,K(u).g);vec3 c=mix(texture2D(P,clamp(u,.001,.999)).rgb,texture2D(B,clamp(u,.002,.998)).rgb,hid);vec3 m=texture2D(M,clamp(u,.002,.998)).rgb;m.b*=1.-hid;",
    // the car: settle on its surface, then lay it over the garage
    " float e1=.55;vec2 k=at(s,e1);for(int i=0;i<4;i++){e1=K(k).b;k=at(s,e1);}vec3 cm=texture2D(M,clamp(k,.002,.998)).rgb;float on=smoothstep(.35,.75,cm.g);",
    " c=mix(c,texture2D(P,clamp(k,.001,.999)).rgb,on);m=mix(m,cm,on);m.g=on;if(on>.5){d=e1;u=k;}",
    " float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.55+.45*smoothstep(.25,.0,abs(u.x-.5)-.1));",
    " float car=m.g;float tubes=step(u.y,.14)*smoothstep(.12,.4,m.b);float lamps=step(.14,u.y)*smoothstep(.1,.6,m.b);",
    // room light: dark until the tubes come on, falling off towards the sides
    " float side=smoothstep(.56,.12,abs(u.x-.49));float room=mix(.035,mix(.16,.60,side),tube);",
    " float door=smoothstep(.565,.59,u.x)*smoothstep(.665,.645,u.x)*smoothstep(.27,.31,u.y)*smoothstep(.56,.5,u.y)*(1.-car);",
    " vec3 o=pow(c,vec3(1.28))*room*(1.+car*.75*tube)*(1.-door*.72);",
    // a hand lamp follows the pointer and reaches nearer surfaces more
    " float asp=res.x/res.y;vec2 q=(v-ptr)*vec2(asp,1.);o+=c*c*(1.-door*.8)*exp(-dot(q,q)*9.)*(.35+d*1.3)*tube*.85;",
    " vec2 ts=at(s,.06);",
    " vec2 tu=vec2((ts.x-.49)/tW+.5,(ts.y-tY)/tH);float ink=(tu.x>0.&&tu.x<1.&&tu.y>0.&&tu.y<1.)?texture2D(T,tu).a:0.;",
    " ink*=(1.-smoothstep(.35,.65,car));ink*=text;",
    " float glow=0.;if(tube>0.){vec2 w=vec2(.02/tW,.02/tH*1.9);glow=(texture2D(T,clamp(tu+w,0.,1.),4.).a+texture2D(T,clamp(tu-w,0.,1.),4.).a)*.07*text*(1.-car);}",
    " o+=glow;o=mix(o,vec3(.97,.97,.98),ink);",
    // headlights and tubes
    " o+=c*tubes*tube*1.6;o+=vec3(1.,.98,.94)*lamps*lamp*1.2;",
    " vec2 r=vec2(1.,"+(IH/IW).toFixed(4)+");vec2 l1=(u-vec2(.3485,.583))*r,l2=(u-vec2(.6315,.583))*r;",
    " float f=exp(-dot(l1,l1)*900.)+exp(-dot(l2,l2)*900.)+.5*(exp(-dot(l1*vec2(.3,2.4),l1*vec2(.3,2.4))*420.)+exp(-dot(l2*vec2(.3,2.4),l2*vec2(.3,2.4))*420.));o+=vec3(.85,.93,1.)*f*lamp*.5;",
    // opening: a red line of light measures the room from front to back
    " float e=d-scan;float line=exp(-e*e*5200.);float wake=smoothstep(.0,.5,e)*0.+exp(-max(e,0.)*9.)*step(0.,e);float sc=step(-.08,scan)*step(scan,1.1);",
    " o+=red*(line*1.5+wake*(.10+g*.75))*sc;",
    // fade the photo out where a tall phone screen is bigger than it
    " float edge=smoothstep(-.06,.10,s.y)*smoothstep(1.06,.86,s.y);o*=mix(1.,edge,step(1.,(res.y/fit)/"+(IH/IW).toFixed(4)+"-.02));",
    " o=o*(1.+o*.18)/(1.+o*.30);o+=(fract(sin(dot(v*res,vec2(12.9,78.2))+time)*43758.5)-.5)*.014;gl_FragColor=vec4(max(o,vec3(.045,.048,.06)),1.);}"
  ].join("\n");
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  var U = {}, pr;
  try { pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link"); } catch (e) { console.warn("3D scene off:", e.message); return null; }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(pr, "p"), 2, gl.FLOAT, false, 0, 0);
  ["P", "M", "T", "B", "F", "res", "cam", "ptr", "red", "fit", "top", "zoom", "scan", "lamp", "tube", "text", "tY", "tH", "tW", "time"].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  function tex(unit, src, mip) {
    gl.activeTexture(gl.TEXTURE0 + unit); var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
  }
  var c = [1, 3, 5].map(function (i) { return parseInt(accent.slice(i, i + 2), 16) / 255; });
  var S = { scan: 1.2, lamp: 0, tube: 0, text: 0, x: 0, y: 0, px: .5, py: .3, zoom: 0 }, want = { x: 0, y: 0, px: .62, py: .42, zoom: 0 }, box = {}, seen = true, ready = false, dead = false, slow = 0, scale = 1, last = 0;
  // headline drawn on its own sheet, then placed on the back wall
  function headline() {
    var tall = innerWidth / innerHeight < .9, w = title.split(" "), rows = tall && w.length > 2 && title.length > 9 ? [w.slice(0, -1).join(" "), w[w.length - 1]] : [title], cv = document.createElement("canvas"), x = cv.getContext("2d");
    cv.width = 2048; cv.height = 1024; var size = 400, font = function () { return "600 " + size + "px Ins, system-ui, sans-serif"; }; x.font = font(); if ("letterSpacing" in x) x.letterSpacing = "-.045em"; x.font = font();
    var widest = Math.max.apply(0, rows.map(function (r) { return x.measureText(r).width; })); size = Math.min(size * 1960 / widest, 470); x.font = font(); if ("letterSpacing" in x) x.letterSpacing = (-size * .045) + "px"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = "#fff";
    var lh = size * .88, used = lh * rows.length + size * .3; rows.forEach(function (r, i) { x.fillText(r, 1024 - size * .02, size * .86 + lh * i); });
    tex(2, cv, true); box.rows = rows.length; box.baseline = (size * .86 + lh * (rows.length - 1)) / 1024;
  }
  function size() {
    var w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 1.5) * scale; canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
    var tall = w / h < .9, cover = Math.max(w, h * IW / IH) * 1.05, fit = tall ? Math.min(cover, w * 2.15) : cover, ph = fit * IH / IW, top = tall ? (h - ph) * .34 : Math.min(0, (h - ph) * .42);
    gl.uniform2f(U.res, w, h); gl.uniform1f(U.fit, fit); gl.uniform1f(U.top, top);
    // width of the headline on the wall, and its baseline just below the roof line so the car overlaps it
    var tw = Math.min(w * (tall ? .9 : .72), 1500) / fit, th = tw * .5 * IW / IH; gl.uniform1f(U.tW, tw); gl.uniform1f(U.tH, th); gl.uniform1f(U.tY, (box.rows > 1 ? .395 : .405) - box.baseline * th);
  }
  function frame(t) {
    if (dead) return; requestAnimationFrame(frame); if (!seen || !ready || document.hidden) { last = 0; return; }
    var dt = last ? Math.min(t - last, 100) : 16; last = t; if (dt > 34) slow++; else slow = Math.max(0, slow - 1); if (slow > 24 && scale > .45) { scale *= .75; slow = 0; size(); }
    var k = 1 - Math.pow(.0022, dt / 1000), z = 1 - Math.pow(.00002, dt / 1000); ["x", "y", "px", "py"].forEach(function (n) { S[n] += (want[n] - S[n]) * k; }); S.zoom += (want.zoom - S.zoom) * z;
    gl.uniform2f(U.cam, S.x * .044 + Math.sin(t / 2600) * .010, S.y * .026 + Math.cos(t / 3300) * .005); gl.uniform2f(U.ptr, S.px, S.py); gl.uniform1f(U.zoom, S.zoom); gl.uniform1f(U.time, t % 1000);
    ["scan", "lamp", "tube", "text"].forEach(function (n) { gl.uniform1f(U[n], S[n]); }); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function image(src) { return new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; }); }
  var font = document.fonts ? Promise.race([document.fonts.load("600 80px Ins", title), new Promise(function (r) { setTimeout(r, 1500); })]) : Promise.resolve();
  Promise.all([image(HERO.photo), image(HERO.map), font, image(HERO.back), image(HERO.far)]).then(function (r) {
    tex(0, r[0]); tex(1, r[1]); tex(3, r[3]); gl.uniform1i(U.B, 3); tex(4, r[4]); gl.uniform1i(U.F, 4); gl.uniform1i(U.P, 0); gl.uniform1i(U.M, 1); gl.uniform1i(U.T, 2); gl.uniform3f(U.red, c[0], c[1], c[2]); headline(); size(); ready = true; root.classList.add("gl"); HERO = null;
    var tl = gsap.timeline(); tl.fromTo(S, { scan: 1.02 }, { scan: -.12, duration: 1.5, ease: "power1.inOut" }, .1).to(S, { lamp: 1, duration: .12, repeat: 2, yoyo: true, ease: "none" }, 1.15).to(S, { lamp: .85, duration: .5 }, 1.55)
      .to(S, { tube: .7, duration: .05 }, 1.5).to(S, { tube: .1, duration: .07 }, 1.57).to(S, { tube: .85, duration: .05 }, 1.72).to(S, { tube: .3, duration: .08 }, 1.79).to(S, { tube: 1, duration: .7, ease: "power2.out" }, 1.9).to(S, { text: 1, duration: .9, ease: "power2.out" }, 1.5);
    if (scrollY > 80) tl.progress(1); requestAnimationFrame(frame);
  }).catch(function (e) { dead = true; console.warn("3D scene off:", e && e.message); root.classList.remove("gl"); root.classList.add("flat"); });
  addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; want.px = e.clientX / innerWidth; want.py = e.clientY / innerHeight; want.x = want.px * 2 - 1; want.y = want.py * 2 - 1; }, { passive: true });
  canvas.parentNode.addEventListener("touchmove", function (e) { var t = e.touches[0]; want.px = t.clientX / innerWidth; want.py = t.clientY / innerHeight; want.x = want.px * 2 - 1; }, { passive: true });
  addEventListener("deviceorientation", function (e) { if (e.gamma == null) return; want.x = Math.max(-1, Math.min(1, e.gamma / 22)); want.y = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); });
  var w0 = innerWidth; addEventListener("resize", function () { if (!ready) return; if (innerWidth !== w0) { w0 = innerWidth; headline(); } size(); });
  canvas.addEventListener("webglcontextlost", function () { dead = true; root.classList.remove("gl"); });
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(canvas);
  return { scroll: function (p) { want.zoom = p * p * 1.15; } };
};
