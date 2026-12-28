// @param: switch | enabled | Hide Native Status Bar | true
// @param: switch | hideRight | Hide Right Side (Battery/Wi-Fi/Signal) | true
// @param: switch | hideLeft | Hide Left Side (Time/Date) | false
// @param: switch | hideHomeInstant | Instant Hide on Home Screen (No Respring) | true

(() => {
  const CATransaction = r_class("CATransaction");
  const NSDecimalNumber = r_class("NSDecimalNumber");
  const ARCHIVE_PATH = "/private/var/mobile/Library/SpringBoard/StatusBarOverrides.archive";

  const ARCHIVES = {
    right: "YnBsaXN0MDDUAQIDBAUGXWBZJGFyY2hpdmVyWCRvYmplY3RzVCR0b3BYJHZlcnNpb25fEA9OU0tleWVkQXJjaGl2ZXKuBwgPGR0mKSxFSkxUV1pVJG51bGzTCQoLDA0OViRjbGFzc11zdGF0dXNCYXJEYXRhXxAnc3VwcHJlc3NlZEJhY2tncm91bmRBY3Rpdml0eUlkZW50aWZpZXJzgA2AAoAD1QkQERITFBUWFxhdY2VsbHVsYXJFbnRyeV8QEG1haW5CYXR0ZXJ5RW50cnlfEBZzZWNvbmRhcnlDZWxsdWxhckVudHJ5WXdpZmlFbnRyeYALgAeACoAIgAnSCRobHFpOUy5vYmplY3RzgAyg0h4fICFYJGNsYXNzZXNaJGNsYXNzbmFtZaUhIiMkJV8QHFNUU3RhdHVzQmFyRGF0YUNlbGx1bGFyRW50cnlfEBtTVFN0YXR1c0JhckRhdGFOZXR3b3JrRW50cnlfEBtTVFN0YXR1c0JhckRhdGFJbnRlZ2VyRW50cnlfEBRTVFN0YXR1c0JhckRhdGFFbnRyeVhOU09iamVjdNIeHycopSgiIyQlXxAYU1RTdGF0dXNCYXJEYXRhV2lmaUVudHJ50h4fKiujKyQlXxAbU1RTdGF0dXNCYXJEYXRhQmF0dGVyeUVudHJ53xASCS0uLzAxMjM0NTY3ODk6Ozw9Pj9AQUJCQEBAQkJAQEJDREJAW2JhZGdlU3RyaW5nXxAVY2FsbEZvcndhcmRpbmdFbmFibGVkXxAPY3Jvc3NmYWRlU3RyaW5nXxAPZGlzcGxheVJhd1ZhbHVlXGRpc3BsYXlWYWx1ZVdlbmFibGVkXxATaXNCb290c3RyYXBDZWxsdWxhcl8QEWxvd0RhdGFNb2RlQWN0aXZlXxASbnVtYmVyU2hhcmluZ1N0YXRlWHJhd1ZhbHVlXxAUc2hvd3NTT1NXaGVuRGlzYWJsZWRcc29zQXZhaWxhYmxlVnN0YXR1c1ZzdHJpbmdcc3VmZml4U3RyaW5nVHR5cGVfEBJ3aWZpQ2FsbGluZ0VuYWJsZWSABIAACIAAEACAAIAA3xASCS0uLzAxMjM0NTY3ODk6Ozw9PkZAR0JCQEBAQkJAQEJISUJAgACAAIAAgADYCTAxMjQ2OTxLQkJAQEJCQoAF1wlNTjJPUFFSQlNAQkJCWGNhcGFjaXR5XGRldGFpbFN0cmluZ18QHHByb21pbmVudGx5U2hvd3NEZXRhaWxTdHJpbmdfEA9zYXZlck1vZGVBY3RpdmVVc3RhdGWABoAA0h4fVVaiViVfEA9TVFN0YXR1c0JhckRhdGHSHh9YWaJZJVVOU1NldNIeH1tcolwlXxAuX1NCU3lzdGVtU3RhdHVzU3RhdHVzQmFyT3ZlcnJpZGVzQXJjaGl2ZVJlY29yZNFeX1Ryb290gAESAAGGoAAIABEAGwAkACkAMgBEAFMAWQBgAGcAdQCfAKEAowClALAAvgDRAOoA9AD2APgA+gD8AP4BAwEOARABEQEWAR8BKgEwAU8BbQGLAaIBqwGwAbYB0QHWAdoB+AIfAisCQwJVAmcCdAJ8ApICpgK7AsQC2wLoAu8C9gMDAwgDHQMfAyEDIgMkAyYDKAMqA1EDUwNVA1cDWQNqA2wDewOEA5EDsAPCA8gDygPMA9ED1APmA+sD7gP0A/kD/AQtBDAENQQ3AAAAAAAAAgEAAAAAAAAAYQAAAAAAAAAAAAAAAAAABDw=",
    left: "YnBsaXN0MDDUAQIDBAUGNThZJGFyY2hpdmVyWCRvYmplY3RzVCR0b3BYJHZlcnNpb25fEA9OU0tleWVkQXJjaGl2ZXKrBwgPFxsiKCosLzJVJG51bGzTCQoLDA0OViRjbGFzc11zdGF0dXNCYXJEYXRhXxAnc3VwcHJlc3NlZEJhY2tncm91bmRBY3Rpdml0eUlkZW50aWZpZXJzgAqAAoAD1AkQERITFBUWWWRhdGVFbnRyeV5zaG9ydFRpbWVFbnRyeVl0aW1lRW50cnmACIAHgAaABdIJGBkaWk5TLm9iamVjdHOACaDSHB0eH1gkY2xhc3Nlc1okY2xhc3NuYW1lox8gIV8QGlNUU3RhdHVzQmFyRGF0YVN0cmluZ0VudHJ5XxAUU1RTdGF0dXNCYXJEYXRhRW50cnlYTlNPYmplY3TTCSMkJSYnV2VuYWJsZWRbc3RyaW5nVmFsdWWABAiAANMJIyQlJimAANMJIyQlJiuAANIcHS0uoi4hXxAPU1RTdGF0dXNCYXJEYXRh0hwdMDGiMSFVTlNTZXTSHB0zNKI0IV8QLl9TQlN5c3RlbVN0YXR1c1N0YXR1c0Jhck92ZXJyaWRlc0FyY2hpdmVSZWNvcmTRNjdUcm9vdIABEgABhqAACAARABsAJAApADIARABQAFYAXQBkAHIAnACeAKAAogCrALUAxADOANAA0gDUANYA2wDmAOgA6QDuAPcBAgEGASMBOgFDAUoBUgFeAWABYQFjAWoBbAFzAXUBegF9AY8BlAGXAZ0BogGlAdYB2QHeAeAAAAAAAAACAQAAAAAAAAA5AAAAAAAAAAAAAAAAAAAB5Q==",
    all: "YnBsaXN0MDDUAQIDBAUGbnFZJGFyY2hpdmVyWCRvYmplY3RzVCR0b3BYJHZlcnNpb25fEA9OU0tleWVkQXJjaGl2ZXKvEBIHCA8fIywvMktQUlpdYWNlaGtVJG51bGzTCQoLDA0OViRjbGFzc11zdGF0dXNCYXJEYXRhXxAnc3VwcHJlc3NlZEJhY2tncm91bmRBY3Rpdml0eUlkZW50aWZpZXJzgBGAAoAD2AkQERITFBUWFxgZGhscHR5dY2VsbHVsYXJFbnRyeVlkYXRlRW50cnlfEBBtYWluQmF0dGVyeUVudHJ5XxAWc2Vjb25kYXJ5Q2VsbHVsYXJFbnRyeV5zaG9ydFRpbWVFbnRyeVl0aW1lRW50cnlZd2lmaUVudHJ5gA+AB4AOgAqACIANgAyACdIJICEiWk5TLm9iamVjdHOAEKDSJCUmJ1gkY2xhc3Nlc1okY2xhc3NuYW1lpScoKSorXxAcU1RTdGF0dXNCYXJEYXRhQ2VsbHVsYXJFbnRyeV8QG1NUU3RhdHVzQmFyRGF0YU5ldHdvcmtFbnRyeV8QG1NUU3RhdHVzQmFyRGF0YUludGVnZXJFbnRyeV8QFFNUU3RhdHVzQmFyRGF0YUVudHJ5WE5TT2JqZWN00iQlLS6lLigpKitfEBhTVFN0YXR1c0JhckRhdGFXaWZpRW50cnnSJCUwMaMxKitfEBtTVFN0YXR1c0JhckRhdGFCYXR0ZXJ5RW50cnnfEBIJMzQ1Njc4OTo7PD0+P0BBQkNERUZHSEhGRkZISEZGSElKSEZbYmFkZ2VTdHJpbmdfEBVjYWxsRm9yd2FyZGluZ0VuYWJsZWRfEA9jcm9zc2ZhZGVTdHJpbmdfEA9kaXNwbGF5UmF3VmFsdWVcZGlzcGxheVZhbHVlV2VuYWJsZWRfEBNpc0Jvb3RzdHJhcENlbGx1bGFyXxARbG93RGF0YU1vZGVBY3RpdmVfEBJudW1iZXJTaGFyaW5nU3RhdGVYcmF3VmFsdWVfEBRzaG93c1NPU1doZW5EaXNhYmxlZFxzb3NBdmFpbGFibGVWc3RhdHVzVnN0cmluZ1xzdWZmaXhTdHJpbmdUdHlwZV8QEndpZmlDYWxsaW5nRW5hYmxlZIAEgAAIgAAQAIAAgADfEBIJMzQ1Njc4OTo7PD0+P0BBQkNETEZNSEhGRkZISEZGSE5PSEaAAIAAgACAANgJNjc4Ojw/QlFISEZGSEhIgAXXCVNUOFVWV1hIWUZISEhYY2FwYWNpdHlcZGV0YWlsU3RyaW5nXxAccHJvbWluZW50bHlTaG93c0RldGFpbFN0cmluZ18QD3NhdmVyTW9kZUFjdGl2ZVVzdGF0ZYAGgADSJCVbXKNcKitfEBpTVFN0YXR1c0JhckRhdGFTdHJpbmdFbnRyedMJOF5fRmBbc3RyaW5nVmFsdWWAC4AA0wk4Xl9GYoAA0wk4Xl9GZIAA0iQlZmeiZytfEA9TVFN0YXR1c0JhckRhdGHSJCVpaqJqK1VOU1NldNIkJWxtom0rXxAuX1NCU3lzdGVtU3RhdHVzU3RhdHVzQmFyT3ZlcnJpZGVzQXJjaGl2ZVJlY29yZNFvcFRyb290gAESAAGGoAAIABEAGwAkACkAMgBEAFkAXwBmAG0AewClAKcAqQCrALwAygDUAOcBAAEPARkBIwElAScBKQErAS0BLwExATMBOAFDAUUBRgFLAVQBXwFlAYQBogHAAdcB4AHlAesCBgILAg8CLQJUAmACeAKKApwCqQKxAscC2wLwAvkDEAMdAyQDKwM4Az0DUgNUA1YDVwNZA1sDXQNfA4YDiAOKA4wDjgOfA6EDsAO5A8YD5QP3A/0D/wQBBAYECgQnBC4EOgQ8BD4ERQRHBE4EUARVBFgEagRvBHIEeAR9BIAEsQS0BLkEuwAAAAAAAAIBAAAAAAAAAHIAAAAAAAAAAAAAAAAAAATA",
    reset: "YnBsaXN0MDDUAQIDBAUGISRZJGFyY2hpdmVyWCRvYmplY3RzVCR0b3BYJHZlcnNpb25fEA9OU0tleWVkQXJjaGl2ZXKnBwgPERUbHlUkbnVsbNMJCgsMDQ5WJGNsYXNzXXN0YXR1c0JhckRhdGFfECdzdXBwcmVzc2VkQmFja2dyb3VuZEFjdGl2aXR5SWRlbnRpZmllcnOABoACgAPRCRCABNIJEhMUWk5TLm9iamVjdHOABaDSFhcYGVgkY2xhc3Nlc1okY2xhc3NuYW1lohkaXxAPU1RTdGF0dXNCYXJEYXRhWE5TT2JqZWN00hYXHB2iHRpVTlNTZXTSFhcfIKIgGl8QLl9TQlN5c3RlbVN0YXR1c1N0YXR1c0Jhck92ZXJyaWRlc0FyY2hpdmVSZWNvcmTRIiNUcm9vdIABEgABhqAACAARABsAJAApADIARABMAFIAWQBgAG4AmACaAJwAngChAKMAqACzALUAtgC7AMQAzwDSAOQA7QDyAPUA+wEAAQMBNAE3ATwBPgAAAAAAAAIBAAAAAAAAACUAAAAAAAAAAAAAAAAAAAFD",
  };

  function toBool(v) {
    if (v === true) return true;
    if (v === false || v === null || v === undefined || v === 0) return false;
    const s = String(v).trim().toLowerCase();
    return !(s === "" || s === "0" || s === "0x0" || s === "false" || s === "no" || s === "nil" || s === "null" || s === "undefined");
  }

  function isNil(p) {
    return !toBool(p);
  }

  function toInt(v) {
    if (typeof v === "number") return Math.trunc(v);
    if (typeof v === "string") {
      const s = v.trim();
      if (s.startsWith("0x") || s.startsWith("0X")) return parseInt(s, 16) || 0;
      return parseInt(s, 10) || 0;
    }
    return v ? 1 : 0;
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

  const CFG = {
    enabled: prefBool("enabled", true),
    hideRight: prefBool("hideRight", true),
    hideLeft: prefBool("hideLeft", false),
    hideHomeInstant: prefBool("hideHomeInstant", true),
  };

  function nsDec(num) {
    return r_msg2(NSDecimalNumber, "decimalNumberWithString:", r_nsstr(Number(num).toFixed(2)));
  }

  function verifyUnarchive(nsData) {
    try {
      const unarch = r_class("NSKeyedUnarchiver");
      const recCls = r_class("_SBSystemStatusStatusBarOverridesArchiveRecord");
      if (isNil(unarch) || isNil(nsData)) return "no-unarch";
      if (!isNil(recCls) && toBool(r_responds(unarch, "unarchivedObjectOfClass:fromData:error:"))) {
        const obj = r_msg2(unarch, "unarchivedObjectOfClass:fromData:error:", recCls, nsData, 0);
        if (!isNil(obj)) {
          let hasCell = 0, hasSec = 0, hasWifi = 0, hasBat = 0;
          try {
            const sbd = toBool(r_responds(obj, "statusBarData")) ? r_msg2(obj, "statusBarData") : null;
            if (!isNil(sbd)) {
              if (toBool(r_responds(sbd, "cellularEntry")) && !isNil(r_msg2(sbd, "cellularEntry"))) hasCell = 1;
              if (toBool(r_responds(sbd, "secondaryCellularEntry")) && !isNil(r_msg2(sbd, "secondaryCellularEntry"))) hasSec = 1;
              if (toBool(r_responds(sbd, "wifiEntry")) && !isNil(r_msg2(sbd, "wifiEntry"))) hasWifi = 1;
              if (toBool(r_responds(sbd, "mainBatteryEntry")) && !isNil(r_msg2(sbd, "mainBatteryEntry"))) hasBat = 1;
            }
          } catch (_) {}
          return "ok(" + hasCell + hasSec + hasWifi + hasBat + ")";
        }
        return "nil-rec";
      }
      if (isNil(recCls)) return "no-recCls";
      return "no-sel";
    } catch (_) {
      return "err";
    }
  }

  function buildNativeArchiveData() {
    const diag = [];
    try {
      const mutCls = r_class("STMutableStatusBarData");
      const recCls = r_class("_SBSystemStatusStatusBarOverridesArchiveRecord");
      const archCls = r_class("NSKeyedArchiver");
      const setCls = r_class("NSSet");
      diag.push("c=" + (isNil(mutCls)?0:1) + (isNil(recCls)?0:1) + (isNil(archCls)?0:1) + (isNil(setCls)?0:1));
      if (isNil(mutCls) || isNil(recCls) || isNil(archCls) || isNil(setCls)) {
        return { data: null, step: diag.join(",") };
      }

      const data = r_msg2(r_msg2(mutCls, "alloc"), "init");
      if (isNil(data)) return { data: null, step: diag.join(",") + ",no-mut" };

      const mkDis = (clsName) => {
        const c = r_class(clsName);
        if (isNil(c)) return null;
        if (toBool(r_responds(c, "disabledEntry"))) return r_msg2(c, "disabledEntry");
        return null;
      };

      if (CFG.hideRight) {
        const dCell = mkDis("STStatusBarDataCellularEntry");
        const dWifi = mkDis("STStatusBarDataWifiEntry");
        const dBat = mkDis("STStatusBarDataBatteryEntry");
        diag.push("d=" + (isNil(dCell)?0:1) + (isNil(dWifi)?0:1) + (isNil(dBat)?0:1));
        if (!isNil(dCell) && toBool(r_responds(data, "setCellularEntry:"))) r_msg2(data, "setCellularEntry:", dCell);
        if (!isNil(dCell) && toBool(r_responds(data, "setSecondaryCellularEntry:"))) r_msg2(data, "setSecondaryCellularEntry:", dCell);
        if (!isNil(dWifi) && toBool(r_responds(data, "setWifiEntry:"))) r_msg2(data, "setWifiEntry:", dWifi);
        if (!isNil(dBat) && toBool(r_responds(data, "setMainBatteryEntry:"))) r_msg2(data, "setMainBatteryEntry:", dBat);
      }

      if (CFG.hideLeft) {
        const dStr = mkDis("STStatusBarDataStringEntry");
        if (!isNil(dStr) && toBool(r_responds(data, "setTimeEntry:"))) r_msg2(data, "setTimeEntry:", dStr);
        if (!isNil(dStr) && toBool(r_responds(data, "setShortTimeEntry:"))) r_msg2(data, "setShortTimeEntry:", dStr);
        if (!isNil(dStr) && toBool(r_responds(data, "setDateEntry:"))) r_msg2(data, "setDateEntry:", dStr);
      }

      const emptySet = r_msg2(setCls, "set");
      let rec = null;
      let initHow = "none";

      // Try all known initializers + KVC fallback
      const tryInit = (sel, tag) => {
        if (!isNil(rec)) return;
        const a = r_msg2(recCls, "alloc");
        if (!isNil(a) && toBool(r_responds(a, sel))) {
          rec = r_msg2(a, sel, data, emptySet);
          if (!isNil(rec)) initHow = tag;
        }
      };
      tryInit("initWithStatusBarData:suppressedBackgroundActivityIdentifiers:", "i1");
      tryInit("initWithStatusBarData:andSuppressedBackgroundActivityIdentifiers:", "i2");

      if (isNil(rec) && toBool(r_responds(recCls, "recordWithStatusBarData:suppressedBackgroundActivityIdentifiers:"))) {
        rec = r_msg2(recCls, "recordWithStatusBarData:suppressedBackgroundActivityIdentifiers:", data, emptySet);
        if (!isNil(rec)) initHow = "c1";
      }

      if (isNil(rec)) {
        const a = r_msg2(r_msg2(recCls, "alloc"), "init");
        if (!isNil(a)) {
          try {
            r_msg2(a, "setValue:forKey:", data, r_nsstr("statusBarData"));
            r_msg2(a, "setValue:forKey:", emptySet, r_nsstr("suppressedBackgroundActivityIdentifiers"));
            rec = a;
            initHow = "kvc";
          } catch (_) {}
        }
      }

      diag.push("r=" + initHow);
      if (isNil(rec)) return { data: null, step: diag.join(",") };

      if (toBool(r_responds(archCls, "archivedDataWithRootObject:requiringSecureCoding:error:"))) {
        const nsData = r_msg2(archCls, "archivedDataWithRootObject:requiringSecureCoding:error:", rec, 1, 0);
        if (!isNil(nsData)) {
          const len = toBool(r_responds(nsData, "length")) ? toInt(r_msg2(nsData, "length")) : 0;
          diag.push("len=" + len);
          if (len > 64) return { data: nsData, step: diag.join(",") };
        } else {
          diag.push("arch=nil");
        }
      } else {
        diag.push("no-arch-sel");
      }
    } catch (e) {
      diag.push("ex");
    }
    return { data: null, step: diag.join(",") };
  }

  function inspectLiveStatusBar() {
    try {
      const app = r_msg2(r_class("UIApplication"), "sharedApplication");
      if (isNil(app)) return "no-app";
      let sb = toBool(r_responds(app, "statusBar")) ? r_msg2(app, "statusBar") : null;
      if (isNil(sb) && toBool(r_responds(app, "statusBarWindow"))) {
        const w = r_msg2(app, "statusBarWindow");
        if (!isNil(w) && toBool(r_responds(w, "statusBar"))) sb = r_msg2(w, "statusBar");
      }
      if (isNil(sb)) return "no-sb";
      const inner = toBool(r_responds(sb, "statusBar")) ? r_msg2(sb, "statusBar") : sb;
      const cur = (!isNil(inner) && toBool(r_responds(inner, "currentData"))) ? r_msg2(inner, "currentData") : null;
      if (isNil(cur)) return "no-cur";

      const info = (sel) => {
        if (!toBool(r_responds(cur, sel))) return "-";
        const e = r_msg2(cur, sel);
        if (isNil(e)) return "nil";
        const en = toBool(r_responds(e, "isEnabled")) ? (toBool(r_msg2(e, "isEnabled")) ? 1 : 0) : "?";
        const st = toBool(r_responds(e, "status")) ? toInt(r_msg2(e, "status")) : "";
        const tp = toBool(r_responds(e, "type")) ? toInt(r_msg2(e, "type")) : "";
        return en + (st !== "" ? "/s" + st : "") + (tp !== "" ? "/t" + tp : "");
      };
      return "cell=" + info("cellularEntry") + " sec=" + info("secondaryCellularEntry") + " wifi=" + info("wifiEntry") + " bat=" + info("mainBatteryEntry");
    } catch (_) {
      return "err";
    }
  }

  function dataFromB64(b64) {
    const NSData = r_class("NSData");
    return r_msg2(r_msg2(NSData, "alloc"), "initWithBase64EncodedString:options:", r_nsstr(b64), 0);
  }

  function removeArchive() {
    try {
      const fm = r_msg2(r_class("NSFileManager"), "defaultManager");
      if (!isNil(fm) && toBool(r_responds(fm, "removeItemAtPath:error:"))) {
        r_msg2(fm, "removeItemAtPath:error:", r_nsstr(ARCHIVE_PATH), 0);
      }
      if (!isNil(fm) && toBool(r_msg2(fm, "fileExistsAtPath:", r_nsstr(ARCHIVE_PATH)))) {
        const d = dataFromB64(ARCHIVES.reset);
        if (!isNil(d)) r_msg2(d, "writeToFile:atomically:", r_nsstr(ARCHIVE_PATH), 1);
      }
    } catch (_) {}
  }

  function setHomeBarVisible(visible) {
    try {
      const app = r_msg2(r_class("UIApplication"), "sharedApplication");
      if (isNil(app)) return;
      let sb = toBool(r_responds(app, "statusBar")) ? r_msg2(app, "statusBar") : null;
      if (isNil(sb) && toBool(r_responds(app, "statusBarWindow"))) {
        const w = r_msg2(app, "statusBarWindow");
        if (!isNil(w) && toBool(r_responds(w, "statusBar"))) sb = r_msg2(w, "statusBar");
      }
      if (isNil(sb)) return;
      const inner = toBool(r_responds(sb, "statusBar")) ? r_msg2(sb, "statusBar") : null;
      const alpha = visible ? 1.0 : 0.0;
      r_msg2(CATransaction, "begin");
      if (toBool(r_responds(sb, "layer"))) {
        const l = r_msg2(sb, "layer");
        if (!isNil(l)) r_msg2(l, "setValue:forKey:", nsDec(alpha), r_nsstr("opacity"));
      }
      if (!isNil(inner) && toBool(r_responds(inner, "layer"))) {
        const l2 = r_msg2(inner, "layer");
        if (!isNil(l2)) r_msg2(l2, "setValue:forKey:", nsDec(alpha), r_nsstr("opacity"));
      }
      r_msg2(CATransaction, "commit");
      r_msg2(CATransaction, "flush");
    } catch (_) {}
  }

  try {
    if (!CFG.enabled || (!CFG.hideRight && !CFG.hideLeft)) {
      removeArchive();
      setHomeBarVisible(true);
      log("[hide_sb v6] RESTORED — respring to restore in all apps");
      return;
    }

    const mode = (CFG.hideRight && CFG.hideLeft) ? "all" : (CFG.hideRight ? "right" : "left");
    const nat = buildNativeArchiveData();
    let src = "bplist";
    let nsData = nat.data;
    if (!isNil(nsData)) {
      src = "native";
    } else {
      nsData = dataFromB64(ARCHIVES[mode]);
    }
    const unarch = verifyUnarchive(nsData);
    const writeOK = !isNil(nsData) && toBool(r_msg2(nsData, "writeToFile:atomically:", r_nsstr(ARCHIVE_PATH), 1));
    if (CFG.hideHomeInstant) setHomeBarVisible(false);
    const live = inspectLiveStatusBar();
    log("[hide_sb v6] src=" + src + " (" + nat.step + ") unarch=" + unarch + " w=" + (writeOK ? 1 : 0) + " | " + live);
  } catch (e) {
    log("[hide_sb v6] err: " + e);
  }
})();
