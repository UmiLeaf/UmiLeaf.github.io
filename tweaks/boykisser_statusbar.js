// @param: switch | enabled | Enable Boykisser | true
// @param: slider | posX | Position X (pt) | 33.28 | 10.0-160.0
// @param: slider | posY | Position Y (pt) | 26.0 | 8.0-60.0
// @param: slider | size | Size (pt) | 24.69 | 12.0-36.0
// @param: switch | animate | Animate (GPU CAKeyframe) | true
// @param: slider | cycleSec | Loop duration (sec) | 1.1 | 0.3-4.0
// @param: text | framesDir | Custom PNG folder | 

(() => {
  const CATransaction = r_class("CATransaction");
  const NSNumber = r_class("NSNumber");
  const NSDecimalNumber = r_class("NSDecimalNumber");
  const LAYER_NAME = r_nsstr("boykisser_layer_v15");
  const OLD_LAYER_NAMES = [r_nsstr("boykisser_layer_v14"), r_nsstr("boykisser_layer_v13")];
  const ANIM_KEY = r_nsstr("bkAnim");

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
    posX: prefNum("posX", 33.28),
    posY: prefNum("posY", 26.0),
    size: prefNum("size", 24.69),
    animate: prefBool("animate", true),
    cycleSec: Math.max(0.3, Math.min(4.0, prefNum("cycleSec", 1.1))),
    framesDir: prefStr("framesDir", ""),
  };

  // Real Boykisser 64x64 RGBA PNG sequence (transparent bg, crisp dark outline + white fill)
  const DEFAULT_FRAMES_B64 = [
    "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"
  ];

  function nsInt(n) {
    return r_msg2(NSNumber, "numberWithInt:", Math.round(n));
  }

  function nsDec(num) {
    return r_msg2(NSDecimalNumber, "decimalNumberWithString:", r_nsstr(Number(num).toFixed(2)));
  }

  function loadCGImages() {
    const UIImage = r_class("UIImage");
    const NSData = r_class("NSData");
    const uiFrames = [];
    const cgFrames = [];

    if (CFG.framesDir) {
      const fm = r_msg2(r_class("NSFileManager"), "defaultManager");
      const p = r_nsstr(CFG.framesDir);
      if (!isNil(fm) && !isNil(p) && toBool(r_msg2(fm, "fileExistsAtPath:", p))) {
        const list = r_msg2(fm, "contentsOfDirectoryAtPath:error:", p, 0);
        const n = isNil(list) ? 0 : toInt(r_msg2(list, "count"));
        const suffix = r_nsstr(".png");
        const sep = r_nsstr(CFG.framesDir.endsWith("/") ? "" : "/");
        for (let i = 0; i < n && cgFrames.length < 16; i++) {
          const nameObj = r_msg2(list, "objectAtIndex:", i);
          if (isNil(nameObj)) continue;
          const lower = r_msg2(nameObj, "lowercaseString");
          if (!isNil(lower) && toBool(r_msg2(lower, "hasSuffix:", suffix))) {
            const full1 = r_msg2(p, "stringByAppendingString:", sep);
            const full2 = r_msg2(full1, "stringByAppendingString:", nameObj);
            const img = r_msg2(UIImage, "imageWithContentsOfFile:", full2);
            if (!isNil(img)) {
              r_msg2(img, "retain");
              const cg = r_msg2(img, "CGImage");
              if (!isNil(cg)) {
                uiFrames.push(img);
                cgFrames.push(cg);
              }
            }
          }
        }
      }
    }

    if (cgFrames.length === 0) {
      for (const b64 of DEFAULT_FRAMES_B64) {
        const nsB64 = r_nsstr(b64);
        if (isNil(nsB64)) continue;
        const data = r_msg2(r_msg2(NSData, "alloc"), "initWithBase64EncodedString:options:", nsB64, 0);
        if (isNil(data)) continue;
        const img = r_msg2(r_msg2(UIImage, "alloc"), "initWithData:", data);
        if (isNil(img)) continue;
        const cg = r_msg2(img, "CGImage");
        if (!isNil(cg)) {
          uiFrames.push(img);
          cgFrames.push(cg);
        }
      }
    }

    return { uiFrames, cgFrames };
  }

  function findLayers(winLayer) {
    const subs = r_msg2(winLayer, "sublayers");
    const n = isNil(subs) ? 0 : toInt(r_msg2(subs, "count"));
    let current = null;
    const oldOnes = [];
    if (n <= 0 || n > 100) return { current, oldOnes };

    for (let i = n - 1; i >= 0; i--) {
      const sub = r_msg2(subs, "objectAtIndex:", i);
      if (isNil(sub) || !toBool(r_responds(sub, "name"))) continue;
      const nm = r_msg2(sub, "name");
      if (isNil(nm)) continue;
      if (toBool(r_msg2(nm, "isEqualToString:", LAYER_NAME))) {
        if (!current) current = sub;
        else oldOnes.push(sub);
      } else if (OLD_LAYER_NAMES.some((o) => toBool(r_msg2(nm, "isEqualToString:", o)))) {
        oldOnes.push(sub);
      }
    }
    return { current, oldOnes };
  }

  function buildAnim(cgFrames) {
    const anim = r_msg2(r_class("CAKeyframeAnimation"), "animationWithKeyPath:", r_nsstr("contents"));
    const vals = r_msg2(r_class("NSMutableArray"), "array");
    for (const cg of cgFrames) {
      r_msg2(vals, "addObject:", cg);
    }
    r_msg2(anim, "setValues:", vals);
    r_msg2(anim, "setCalculationMode:", r_nsstr("discrete"));
    r_msg2(anim, "setValue:forKey:", nsDec(CFG.cycleSec), r_nsstr("duration"));
    r_msg2(anim, "setValue:forKey:", nsInt(99999999), r_nsstr("repeatCount"));
    r_msg2(anim, "setRemovedOnCompletion:", 0);
    return anim;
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

    const { current: existing, oldOnes } = findLayers(winLayer);

    // Switch OFF -> cleanly remove current + any leftover v13 layers
    if (!CFG.enabled) {
      if (!isNil(existing) || oldOnes.length > 0) {
        r_msg2(CATransaction, "begin");
        if (!isNil(existing)) {
          r_msg2(existing, "removeAllAnimations");
          r_msg2(existing, "removeFromSuperlayer");
        }
        for (const old of oldOnes) {
          r_msg2(old, "removeAllAnimations");
          r_msg2(old, "removeFromSuperlayer");
        }
        r_msg2(CATransaction, "commit");
        r_msg2(CATransaction, "flush");
        log("[bk v15] removed");
      } else {
        log("[bk v15] already off");
      }
      return;
    }

    // UPDATE existing v14 Boykisser in-place
    if (!isNil(existing)) {
      r_msg2(CATransaction, "begin");
      for (const old of oldOnes) {
        r_msg2(old, "removeAllAnimations");
        r_msg2(old, "removeFromSuperlayer");
      }
      r_msg2(existing, "setValue:forKeyPath:", nsDec(CFG.size), r_nsstr("bounds.size.width"));
      r_msg2(existing, "setValue:forKeyPath:", nsDec(CFG.size), r_nsstr("bounds.size.height"));
      r_msg2(existing, "setValue:forKeyPath:", nsDec(CFG.posX), r_nsstr("position.x"));
      r_msg2(existing, "setValue:forKeyPath:", nsDec(CFG.posY), r_nsstr("position.y"));
      r_msg2(existing, "setValue:forKeyPath:", nsInt(999), r_nsstr("zPosition"));

      if (CFG.framesDir) {
        const { cgFrames } = loadCGImages();
        if (cgFrames.length > 0) {
          r_msg2(existing, "setContents:", cgFrames[0]);
          if (CFG.animate && cgFrames.length > 1) {
            r_msg2(existing, "addAnimation:forKey:", buildAnim(cgFrames), ANIM_KEY);
          } else {
            r_msg2(existing, "removeAnimationForKey:", ANIM_KEY);
          }
        }
      } else if (!CFG.animate) {
        r_msg2(existing, "removeAnimationForKey:", ANIM_KEY);
      }

      r_msg2(CATransaction, "commit");
      r_msg2(CATransaction, "flush");
      log("[bk v15] moved -> (" + CFG.posX + "," + CFG.posY + ") size=" + CFG.size);
      return;
    }

    // CREATE new real Boykisser layer — 100% inside CATransaction
    const { uiFrames, cgFrames } = loadCGImages();
    if (cgFrames.length === 0) return;

    const layer = r_msg2(r_class("CALayer"), "layer");
    if (isNil(layer)) return;
    r_msg2(layer, "retain");

    r_msg2(CATransaction, "begin");
    for (const old of oldOnes) {
      r_msg2(old, "removeAllAnimations");
      r_msg2(old, "removeFromSuperlayer");
    }
    r_msg2(layer, "setName:", LAYER_NAME);
    r_msg2(layer, "setContents:", cgFrames[0]);
    r_msg2(layer, "setValue:forKeyPath:", nsDec(CFG.size), r_nsstr("bounds.size.width"));
    r_msg2(layer, "setValue:forKeyPath:", nsDec(CFG.size), r_nsstr("bounds.size.height"));
    r_msg2(layer, "setValue:forKeyPath:", nsDec(CFG.posX), r_nsstr("position.x"));
    r_msg2(layer, "setValue:forKeyPath:", nsDec(CFG.posY), r_nsstr("position.y"));
    r_msg2(layer, "setValue:forKeyPath:", nsInt(999), r_nsstr("zPosition"));
    r_msg2(layer, "setMagnificationFilter:", r_nsstr("linear"));

    if (CFG.animate && cgFrames.length > 1) {
      r_msg2(layer, "addAnimation:forKey:", buildAnim(cgFrames), ANIM_KEY);
    }

    r_msg2(winLayer, "addSublayer:", layer);
    r_msg2(CATransaction, "commit");
    r_msg2(CATransaction, "flush");

    if (typeof globalThis !== "undefined") {
      globalThis.__bkImages = uiFrames;
    }
    log("[bk v15] created -> (" + CFG.posX + "," + CFG.posY + ") size=" + CFG.size);
  } catch (e) {
    log("[bk v15] err: " + e);
  }
})();