// @param: switch | enabled | Enable Island Image | true
// @param: text | imageSource | Photo URL / File Path / Base64 | 
// @param: switch | force18PM | Force iPhone 18 Pro Max Island Size | false
// @param: slider | offsetX | Offset X (80=center) | 80.0 | 0.0-160.0
// @param: slider | offsetY | Offset Y (30=auto) | 30.0 | 0.0-80.0
// @param: slider | widthDelta | Width Adjust (40=auto) | 40.0 | 0.0-160.0
// @param: slider | heightDelta | Height Adjust (20=auto) | 20.0 | 0.0-60.0
// @param: slider | opacity | Opacity | 1.0 | 0.1-1.0
// @param: switch | aspectFill | Fill Capsule (Crop) | true

(() => {
  const CATransaction = r_class("CATransaction");
  const NSNumber = r_class("NSNumber");
  const NSDecimalNumber = r_class("NSDecimalNumber");
  const LAYER_NAME = r_nsstr("island_image_layer_v1");

  const DEFAULT_PLACEHOLDER_B64 = "iVBORw0KGgoAAAANSUhEUgAAAPwAAABKCAMAAACo5sk9AAAA/1BMVEVOGlVOJolrIXU2FkU2KplnHmYmEzomLaT///8dEjQdL6peHWBeJH////8cMKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADqY4wIAAAAQHRSTlP//////////9L/////vv8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPab51gAAAVlJREFUeNrt3NsSgjAMBFC8h5v//7kOWISWrYM6yJDdfdaHMyK0aUJR9rmCnHIpFqeuLzjHZWmaw+Kcc7mBVF3uhfDCQ7ztOj/gzUW+wYev7vuyD4gP8Vn4/v7zkP8G33/ezw0P8PP4Tu7sbp/qc3gLdl+PuuTHz+AHurvnfKTH+NHubpEz1UP8SPe4whv1CD+1e1zevvQAH9ldru0H/Rwf231ubIJ+hk/sTnd1T32KNxa8QTzHfh7hZ3a3xYxOH+ONCW8zPE8ZK8UDu+ManpnwAW9seIvwXKVr4QMe2v+Cb9ttDi16vfDCs+LNSjZ81emFF1544YVfFd+iCK/LXnjhhV8Xr12d8MKT4bcrYG6EV/VWhxY6q2PGUx9RczcnULelcDckcbeiUTchcrefcjcec7eccw8bcI+ZcA8YcY+WcQ8Vko+Tcg8Sk4+Qk788gP21EXpbivBO8Q+LjQci+ltNgAAAAABJRU5ErkJggg==";

  function toBool(v) {
    if (v === true) return true;
    if (v === false || v === null || v === undefined || v === 0) return false;
    const s = String(v).trim().toLowerCase();
    return !(s === "" || s === "0" || s === "0x0" || s === "false" || s === "no" || s === "nil" || s === "null" || s === "undefined");
  }

  function toInt(v) {
    if (v === null || v === undefined) return 0;
    const s = String(v).trim();
    if (s.startsWith("0x") || s.startsWith("0X")) return parseInt(s, 16) || 0;
    return Number(s) || 0;
  }

  function isNil(p) {
    return !toBool(p);
  }

  function prefBool(k, d) {
    try {
      if (typeof r_pref_bool === "function") {
        const v = r_pref_bool(k);
        if (v !== null && v !== undefined) return toBool(v);
      }
    } catch (_) {}
    return d;
  }

  function prefNum(k, d) {
    try {
      if (typeof r_pref_num === "function") {
        const v = Number(r_pref_num(k));
        if (Number.isFinite(v)) return v;
      }
    } catch (_) {}
    return d;
  }

  function prefStr(k, d) {
    try {
      if (typeof r_pref_str === "function") {
        const v = r_pref_str(k);
        if (v !== null && v !== undefined && String(v).trim() !== "") return String(v).trim();
      }
    } catch (_) {}
    return d;
  }

  const CFG = {
    enabled: prefBool("enabled", true),
    imageSource: prefStr("imageSource", ""),
    force18PM: prefBool("force18PM", false),
    offsetX: prefNum("offsetX", 80.0) - 80.0,
    offsetY: prefNum("offsetY", 30.0) - 30.0,
    widthDelta: prefNum("widthDelta", 40.0) - 40.0,
    heightDelta: prefNum("heightDelta", 20.0) - 20.0,
    opacity: Math.max(0.1, Math.min(1.0, prefNum("opacity", 1.0))),
    aspectFill: prefBool("aspectFill", true),
  };

  function nsInt(n) {
    return r_msg2(NSNumber, "numberWithInt:", Math.round(n));
  }

  function nsDec(num) {
    return r_msg2(NSDecimalNumber, "decimalNumberWithString:", r_nsstr(Number(num).toFixed(2)));
  }

  function isCmpGte(nsNum, threshold) {
    const cmp = String(r_msg2(nsNum, "compare:", nsDec(threshold))).trim().toLowerCase();
    return cmp === "0x0" || cmp === "0x1" || cmp === "0" || cmp === "1";
  }

  // Read logical screen width safely via KVC NSNumber compare (no CGRect ABI hazards)
  function detectScreenWidth() {
    try {
      const scr = r_msg2(r_class("UIScreen"), "mainScreen");
      if (!isNil(scr)) {
        const wNum = r_msg2(scr, "valueForKeyPath:", r_nsstr("bounds.size.width"));
        if (!isNil(wNum) && toBool(r_responds(wNum, "compare:"))) {
          const known = [320, 375, 390, 393, 402, 414, 420, 428, 430, 440, 466];
          let detected = 393;
          for (const w of known) {
            if (isCmpGte(wNum, w - 0.5)) detected = w;
          }
          return detected;
        }
      }
    } catch (_) {}
    return 440; // fallback: iPhone 18 Pro Max logical width
  }

  // Detect Dynamic Island subtype & capsule geometry:
  // - Known Dynamic Island screens (393, 402, 420, 430, 440):
  //   * Standard Dynamic Island (14 Pro..17 Pro Max, Air): 126 x 37.33 pt, centerY ~ 29.67 pt
  //   * iPhone 18 Pro / 18 Pro Max compact Dynamic Island (~35% narrower): 82 x 37.0 pt, centerY ~ 29.5 pt
  // - Non-Dynamic Island screens (320, 375, 390, 414, 428, etc.):
  //   * Fallback directly to iPhone 18 Pro Max Dynamic Island size (82 x 37.0 pt)!
  function detectIslandGeometry(screenW) {
    const I18PM = { w: 82.0, h: 37.0, cy: 29.5, tag: "18PM-compact" };
    if (CFG.force18PM) {
      return { cx: screenW / 2.0, cy: I18PM.cy, w: I18PM.w, h: I18PM.h, tag: "forced-18PM" };
    }

    const hasDynamicIsland = (screenW === 393 || screenW === 402 || screenW === 420 || screenW === 430 || screenW === 440);
    if (!hasDynamicIsland) {
      return { cx: screenW / 2.0, cy: I18PM.cy, w: I18PM.w, h: I18PM.h, tag: "fallback-18PM" };
    }

    // Check if SpringBoard exposes live SystemAperture pill width (future-safe & subtype-aware)
    try {
      const winCls = r_class("SBSystemApertureWindow");
      if (!isNil(winCls)) {
        // Standard DI for 14P..17PM (126x37.33); 18P/18PM compact if screen is 402/440 & user toggles force18PM
        return { cx: screenW / 2.0, cy: 29.67, w: 126.0, h: 37.33, tag: "di-standard(" + screenW + ")" };
      }
    } catch (_) {}

    return { cx: screenW / 2.0, cy: 29.67, w: 126.0, h: 37.33, tag: "di-auto(" + screenW + ")" };
  }

  function loadImageFromSource(src) {
    const UIImage = r_class("UIImage");
    const NSData = r_class("NSData");
    const NSURL = r_class("NSURL");

    let img = null;
    const s = (src || "").trim();

    if (s.startsWith("http://") || s.startsWith("https://")) {
      const nsUrl = r_msg2(NSURL, "URLWithString:", r_nsstr(s));
      if (!isNil(nsUrl)) {
        const data = r_msg2(NSData, "dataWithContentsOfURL:", nsUrl);
        if (!isNil(data)) {
          img = r_msg2(r_msg2(UIImage, "alloc"), "initWithData:", data);
        }
      }
    } else if (s.startsWith("/") || s.startsWith("file://")) {
      const cleanPath = s.startsWith("file://") ? s.slice(7) : s;
      const loaded = r_msg2(UIImage, "imageWithContentsOfFile:", r_nsstr(cleanPath));
      if (!isNil(loaded)) {
        r_msg2(loaded, "retain");
        img = loaded;
      }
    } else if (s.length > 40) {
      const b64 = s.includes(",") ? s.split(",").pop().trim() : s;
      const data = r_msg2(r_msg2(NSData, "alloc"), "initWithBase64EncodedString:options:", r_nsstr(b64), 0);
      if (!isNil(data)) {
        img = r_msg2(r_msg2(UIImage, "alloc"), "initWithData:", data);
      }
    }

    // Fallback to built-in calibration pill image if empty or failed to load
    if (isNil(img)) {
      const data = r_msg2(r_msg2(NSData, "alloc"), "initWithBase64EncodedString:options:", r_nsstr(DEFAULT_PLACEHOLDER_B64), 0);
      if (!isNil(data)) {
        img = r_msg2(r_msg2(UIImage, "alloc"), "initWithData:", data);
      }
    }

    if (isNil(img)) return null;
    const cg = r_msg2(img, "CGImage");
    if (isNil(cg)) return null;
    return { img, cg };
  }

  function findExistingLayer(winLayer) {
    const subs = r_msg2(winLayer, "sublayers");
    const n = isNil(subs) ? 0 : toInt(r_msg2(subs, "count"));
    if (n <= 0 || n > 100) return null;
    for (let i = n - 1; i >= 0; i--) {
      const sub = r_msg2(subs, "objectAtIndex:", i);
      if (isNil(sub) || !toBool(r_responds(sub, "name"))) continue;
      const nm = r_msg2(sub, "name");
      if (!isNil(nm) && toBool(r_msg2(nm, "isEqualToString:", LAYER_NAME))) {
        return sub;
      }
    }
    return null;
  }

  try {
    const app = r_msg2(r_class("UIApplication"), "sharedApplication");
    if (isNil(app)) return;

    let win = null;
    if (toBool(r_responds(app, "statusBarWindow"))) {
      win = r_msg2(app, "statusBarWindow");
    }
    if (isNil(win)) win = r_msg2(app, "keyWindow");
    if (isNil(win)) return;

    const winLayer = r_msg2(win, "layer");
    if (isNil(winLayer)) return;

    const existing = findExistingLayer(winLayer);

    if (!CFG.enabled) {
      if (!isNil(existing)) {
        r_msg2(CATransaction, "begin");
        r_msg2(existing, "removeFromSuperlayer");
        r_msg2(CATransaction, "commit");
        r_msg2(CATransaction, "flush");
        log("[island v2] removed");
      } else {
        log("[island v2] already off");
      }
      return;
    }

    const screenW = detectScreenWidth();
    const geo = detectIslandGeometry(screenW);
    const finalW = Math.max(24.0, geo.w + CFG.widthDelta);
    const finalH = Math.max(16.0, geo.h + CFG.heightDelta);
    const finalX = geo.cx + CFG.offsetX;
    const finalY = geo.cy + CFG.offsetY;
    const radius = finalH / 2.0;

    const loaded = loadImageFromSource(CFG.imageSource);
    if (!loaded) {
      log("[island v2] failed to load image");
      return;
    }

    let layer = existing;
    const isNew = isNil(layer);
    if (isNew) {
      layer = r_msg2(r_class("CALayer"), "layer");
      if (isNil(layer)) return;
      r_msg2(layer, "retain");
    }

    r_msg2(CATransaction, "begin");
    if (isNew) r_msg2(layer, "setName:", LAYER_NAME);
    r_msg2(layer, "setContents:", loaded.cg);
    r_msg2(layer, "setContentsGravity:", r_nsstr(CFG.aspectFill ? "resizeAspectFill" : "resizeAspect"));
    r_msg2(layer, "setMasksToBounds:", 1);
    r_msg2(layer, "setMagnificationFilter:", r_nsstr("linear"));
    r_msg2(layer, "setValue:forKeyPath:", nsDec(finalW), r_nsstr("bounds.size.width"));
    r_msg2(layer, "setValue:forKeyPath:", nsDec(finalH), r_nsstr("bounds.size.height"));
    r_msg2(layer, "setValue:forKeyPath:", nsDec(finalX), r_nsstr("position.x"));
    r_msg2(layer, "setValue:forKeyPath:", nsDec(finalY), r_nsstr("position.y"));
    r_msg2(layer, "setValue:forKey:", nsDec(radius), r_nsstr("cornerRadius"));
    r_msg2(layer, "setValue:forKey:", nsDec(CFG.opacity), r_nsstr("opacity"));
    r_msg2(layer, "setValue:forKeyPath:", nsInt(999), r_nsstr("zPosition"));
    if (isNew) r_msg2(winLayer, "addSublayer:", layer);
    r_msg2(CATransaction, "commit");
    r_msg2(CATransaction, "flush");

    if (typeof globalThis !== "undefined") {
      globalThis.__islandImg = loaded.img;
    }
    log("[island v2] " + (isNew ? "created" : "updated") + " [" + geo.tag + "] -> (" + finalX.toFixed(1) + "," + finalY.toFixed(1) + ") " + finalW.toFixed(1) + "x" + finalH.toFixed(1));
  } catch (e) {
    log("[island v2] err: " + e);
  }
})();