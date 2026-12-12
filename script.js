   // --- OBSŁUGA ZAKŁADEK ---
    function openTab(tabId, clickedButton) {
      document.querySelectorAll(".tab-content").forEach(tab => tab.classList.remove("active"));
      document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));

      document.getElementById(tabId).classList.add("active");
      clickedButton.classList.add("active");
    }
// --- MODUŁ 1: KONWERTER OBRAZÓW ---
    (() => {
  const fileInput = document.getElementById("fileInput");
  const formatSelect = document.getElementById("formatSelect");
  const qualityRange = document.getElementById("qualityRange");
  const qualityInput = document.getElementById("qualityInput");
  const qualityValue = document.getElementById("qualityValue");
  const scaleRange = document.getElementById("scaleRange");
  const scaleInput = document.getElementById("scaleInput");
  const scaleValue = document.getElementById("scaleValue");
  const singleNameRow = document.getElementById("singleNameRow");
  const fileNameInput = document.getElementById("fileNameInput");
  const imgInfo = document.getElementById("imgInfo");
  const convertBtn = document.getElementById("convertBtn");
  const multiFileList = document.getElementById("multiFileList");
  const preview = document.getElementById("preview");

  if (!fileInput || !convertBtn || !multiFileList) return;

  let activeObjectUrls = [];

  function clearObjectUrls() {
    activeObjectUrls.forEach((u) => URL.revokeObjectURL(u));
    activeObjectUrls = [];
  }

  function clampNum(val, min, max, fallback) {
    const parsed = Number(val);
    if (Number.isNaN(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
  }

  function syncAllCardsQuality(val) {
    multiFileList.querySelectorAll(".custom-file-quality").forEach((inp) => {
      inp.value = val;
    });
  }

  function syncAllCardsScale(val) {
    multiFileList.querySelectorAll(".custom-file-scale").forEach((inp) => {
      inp.value = val;
    });
  }

  function setQuality(rawVal, shouldClampInput = false, syncCards = true) {
    const num = Number(rawVal);
    if (Number.isNaN(num)) return;

    const clamped = clampNum(num, 10, 100, 92);
    qualityRange.value = clamped;
    qualityValue.textContent = clamped;
    if (shouldClampInput) {
      qualityInput.value = clamped;
    }
    if (syncCards) {
      syncAllCardsQuality(clamped);
    }
  }

  function setScale(rawVal, shouldClampInput = false, syncCards = true) {
    const num = Number(rawVal);
    if (Number.isNaN(num)) return;

    const clamped = clampNum(num, 25, 200, 100);
    scaleRange.value = clamped;
    scaleValue.textContent = clamped;
    if (shouldClampInput) {
      scaleInput.value = clamped;
    }
    if (syncCards) {
      syncAllCardsScale(clamped);
    }
  }

  qualityRange.addEventListener("input", () => {
    qualityInput.value = qualityRange.value;
    qualityValue.textContent = qualityRange.value;
    syncAllCardsQuality(qualityRange.value);
  });

  qualityInput.addEventListener("input", () => {
    if (qualityInput.value === "") return;
    setQuality(qualityInput.value, false, true);
  });

  qualityInput.addEventListener("blur", () => {
    setQuality(qualityInput.value, true, true);
  });

  scaleRange.addEventListener("input", () => {
    scaleInput.value = scaleRange.value;
    scaleValue.textContent = scaleRange.value;
    syncAllCardsScale(scaleRange.value);
  });

  scaleInput.addEventListener("input", () => {
    if (scaleInput.value === "") return;
    setScale(scaleInput.value, false, true);
  });

  scaleInput.addEventListener("blur", () => {
    setScale(scaleInput.value, true, true);
  });

  function stripExtension(filename) {
    return filename.replace(/\.[^/.]+$/, "");
  }

  function sanitizeName(name, fallback) {
    const cleaned = (name || "")
      .trim()
      .replace(/[\\/:*?"<>|]+/g, "_")
      .replace(/\s+/g, "_");
    return cleaned || fallback;
  }

  function renderFileCards(files) {
    clearObjectUrls();
    multiFileList.innerHTML = "";

    if (!files.length) {
      convertBtn.disabled = true;
      imgInfo.textContent = "Nie wybrano żadnego pliku.";
      if (singleNameRow) singleNameRow.style.display = "flex";
      multiFileList.style.display = "none";
      if (preview) {
        preview.style.display = "none";
        preview.removeAttribute("src");
      }
      return;
    }

    convertBtn.disabled = false;

    const totalKb = (files.reduce((sum, f) => sum + f.size, 0) / 1024).toFixed(1);

    // 1 plik: wyłącznie górne pola (nazwa, jakość, skala) + pojedynczy podgląd
    if (files.length === 1) {
      if (singleNameRow) singleNameRow.style.display = "flex";
      multiFileList.style.display = "none";
      imgInfo.textContent = `Wybrano 1 plik (${totalKb} KB). Ustaw nazwę, jakość i skalę u góry.`;

      if (preview) {
        const url = URL.createObjectURL(files[0]);
        activeObjectUrls.push(url);
        preview.src = url;
        preview.style.display = "block";
      }
      return;
    }

    // Wiele plików: górne ustawienia działają jak preset, a pod spodem wyskakują karty
    if (singleNameRow) singleNameRow.style.display = "none";
    multiFileList.style.display = "grid";
    if (preview) {
      preview.style.display = "none";
      preview.removeAttribute("src");
    }

    imgInfo.textContent = `Wybrano plików: ${files.length} (łącznie ${totalKb} KB). U góry ustawiasz wspólny preset, a poniżej możesz zmienić parametry dla każdego pliku.`;

    const currentQuality = clampNum(qualityInput.value || qualityRange.value, 10, 100, 92);
    const currentScale = clampNum(scaleInput.value || scaleRange.value, 25, 200, 100);

    files.forEach((file, index) => {
      const url = URL.createObjectURL(file);
      activeObjectUrls.push(url);

      const card = document.createElement("div");
      card.dataset.index = String(index);
      card.style.cssText =
        "background: rgba(11, 17, 32, 0.85); border: 1px solid #334155; border-radius: 12px; padding: 10px; display: flex; flex-direction: column; gap: 8px;";

      const thumb = document.createElement("img");
      thumb.src = url;
      thumb.alt = file.name;
      thumb.style.cssText =
        "display: block; width: 100%; height: 130px; object-fit: contain; background: #070b14; border-radius: 8px; margin-top: 0;";

      const meta = document.createElement("div");
      meta.style.cssText = "font-size: 12px; color: #94a3b8; word-break: break-word;";
      meta.textContent = `${index + 1}. ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;

      const nameLabel = document.createElement("label");
      nameLabel.style.cssText = "font-size: 12px; color: #cbd5e1;";
      nameLabel.textContent = "Nazwa po konwersji:";

      const nameInput = document.createElement("input");
      nameInput.type = "text";
      nameInput.className = "custom-file-name";
      nameInput.value = stripExtension(file.name);
      nameInput.placeholder = "nazwa bez rozszerzenia";
      nameInput.style.cssText = "width: 100%; padding: 7px 10px; font-size: 13px;";

      const paramsGrid = document.createElement("div");
      paramsGrid.style.cssText = "display: grid; grid-template-columns: 1fr 1fr; gap: 8px;";

      const qBox = document.createElement("div");
      qBox.style.cssText = "display: flex; flex-direction: column; gap: 4px;";
      const qLabel = document.createElement("label");
      qLabel.style.cssText = "font-size: 11px; color: #cbd5e1;";
      qLabel.textContent = "Jakość (10–100%):";
      const qInput = document.createElement("input");
      qInput.type = "number";
      qInput.min = "10";
      qInput.max = "100";
      qInput.step = "1";
      qInput.value = String(currentQuality);
      qInput.className = "custom-file-quality";
      qInput.style.cssText = "width: 100%; padding: 6px 8px; font-size: 13px;";
      qInput.addEventListener("blur", () => {
        qInput.value = String(clampNum(qInput.value, 10, 100, currentQuality));
      });
      qBox.appendChild(qLabel);
      qBox.appendChild(qInput);

      const sBox = document.createElement("div");
      sBox.style.cssText = "display: flex; flex-direction: column; gap: 4px;";
      const sLabel = document.createElement("label");
      sLabel.style.cssText = "font-size: 11px; color: #cbd5e1;";
      sLabel.textContent = "Skala (25–200%):";
      const sInput = document.createElement("input");
      sInput.type = "number";
      sInput.min = "25";
      sInput.max = "200";
      sInput.step = "5";
      sInput.value = String(currentScale);
      sInput.className = "custom-file-scale";
      sInput.style.cssText = "width: 100%; padding: 6px 8px; font-size: 13px;";
      sInput.addEventListener("blur", () => {
        sInput.value = String(clampNum(sInput.value, 25, 200, currentScale));
      });
      sBox.appendChild(sLabel);
      sBox.appendChild(sInput);

      paramsGrid.appendChild(qBox);
      paramsGrid.appendChild(sBox);

      card.appendChild(thumb);
      card.appendChild(meta);
      card.appendChild(nameLabel);
      card.appendChild(nameInput);
      card.appendChild(paramsGrid);
      multiFileList.appendChild(card);
    });
  }

  fileInput.addEventListener("change", () => {
    const files = Array.from(fileInput.files || []);
    renderFileCards(files);
  });

  function readImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve(img);
      };
      img.onerror = (err) => {
        URL.revokeObjectURL(url);
        reject(err);
      };
      img.src = url;
    });
  }

  function downloadFile(dataUrl, filename) {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  convertBtn.addEventListener("click", async () => {
    const files = Array.from(fileInput.files || []);
    if (!files.length) return;

    setQuality(qualityInput.value, true, false);
    setScale(scaleInput.value, true, false);

    const mime = formatSelect.value || "image/png";
    const ext = mime === "image/jpeg" ? "jpg" : mime === "image/webp" ? "webp" : "png";
    const topQuality = Number(qualityRange.value) / 100;
    const topScale = Number(scaleRange.value) / 100;

    const customNameInputs = Array.from(multiFileList.querySelectorAll(".custom-file-name"));
    const customQualityInputs = Array.from(multiFileList.querySelectorAll(".custom-file-quality"));
    const customScaleInputs = Array.from(multiFileList.querySelectorAll(".custom-file-scale"));

    convertBtn.disabled = true;
    const oldText = convertBtn.textContent;

    try {
      for (let i = 0; i < files.length; i++) {
        convertBtn.textContent =
          files.length > 1 ? `Przetwarzanie (${i + 1}/${files.length})...` : "Przetwarzanie...";

        const file = files[i];
        const img = await readImage(file);

        const isSingle = files.length === 1;
        const rawCardQuality = !isSingle ? customQualityInputs[i]?.value : undefined;
        const rawCardScale = !isSingle ? customScaleInputs[i]?.value : undefined;

        const fileQuality =
          rawCardQuality !== undefined && rawCardQuality !== ""
            ? clampNum(rawCardQuality, 10, 100, topQuality * 100) / 100
            : topQuality;

        const fileScale =
          rawCardScale !== undefined && rawCardScale !== ""
            ? clampNum(rawCardScale, 25, 200, topScale * 100) / 100
            : topScale;

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * fileScale));
        canvas.height = Math.max(1, Math.round(img.height * fileScale));

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const dataUrl =
          mime === "image/png" ? canvas.toDataURL(mime) : canvas.toDataURL(mime, fileQuality);

        const rawCustomName = isSingle ? fileNameInput.value : customNameInputs[i]?.value;
        const fallbackName = stripExtension(file.name) || `obraz_${i + 1}`;
        const finalBaseName = sanitizeName(rawCustomName, fallbackName);
        const outName = `${finalBaseName}.${ext}`;

        downloadFile(dataUrl, outName);

        if (files.length > 1 && i < files.length - 1) {
          await new Promise((r) => setTimeout(r, 200));
        }
      }
    } finally {
      convertBtn.disabled = false;
      convertBtn.textContent = oldText;
    }
  });
})();
// --- MODUŁ 2: SYNTEZATOR MOWY (TTS) ---
const ttsText = document.getElementById("ttsText");
const rateRange = document.getElementById("rateRange");
const rateValue = document.getElementById("rateValue");
const speakBtn = document.getElementById("speakBtn");
const stopBtn = document.getElementById("stopBtn");
const voiceSelect = document.getElementById("voiceSelect");
const volumeRange = document.getElementById("volumeRange");
const volumeValue = document.getElementById("volumeValue");
const pitchRange = document.getElementById("pitchRange");
const pitchValue = document.getElementById("pitchValue");

let availableVoices = [];

function populateVoices() {
  if (!("speechSynthesis" in window) || !voiceSelect) return;

  availableVoices = window.speechSynthesis.getVoices();
  const previousVoiceURI = voiceSelect.value;
  voiceSelect.innerHTML = "";

  if (!availableVoices.length) {
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "Domyślny głos systemowy";
    voiceSelect.appendChild(opt);
    return;
  }

  availableVoices.forEach((voice, index) => {
    const opt = document.createElement("option");
    opt.value = voice.voiceURI || String(index);
    opt.textContent = `${voice.name} (${voice.lang})`;
    voiceSelect.appendChild(opt);
  });

  if (previousVoiceURI && [...voiceSelect.options].some((o) => o.value === previousVoiceURI)) {
    voiceSelect.value = previousVoiceURI;
  } else {
    const plVoiceIndex = availableVoices.findIndex((v) => v.lang && v.lang.toLowerCase().startsWith("pl"));
    if (plVoiceIndex !== -1) {
      const plVoice = availableVoices[plVoiceIndex];
      voiceSelect.value = plVoice.voiceURI || String(plVoiceIndex);
    }
  }
}

if ("speechSynthesis" in window) {
  populateVoices();
  window.speechSynthesis.onvoiceschanged = populateVoices;
}

if (rateRange && rateValue) {
  rateRange.addEventListener("input", () => {
    rateValue.textContent = Number(rateRange.value).toFixed(1);
  });
}

if (volumeRange && volumeValue) {
  volumeRange.addEventListener("input", () => {
    volumeValue.textContent = Math.round(parseFloat(volumeRange.value) * 100);
  });
}

if (pitchRange && pitchValue) {
  pitchRange.addEventListener("input", () => {
    pitchValue.textContent = parseFloat(pitchRange.value).toFixed(1);
  });
}

if (speakBtn) {
  speakBtn.addEventListener("click", () => {
    const text = ttsText.value.trim();
    if (!text) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);

    if (rateRange) {
      utterance.rate = parseFloat(rateRange.value) || 1;
    }
    if (volumeRange) {
      utterance.volume = parseFloat(volumeRange.value);
    }
    if (pitchRange) {
      utterance.pitch = parseFloat(pitchRange.value) || 1;
    }
    if (voiceSelect && availableVoices.length) {
      const chosenVoice = availableVoices.find(
        (v, idx) => (v.voiceURI || String(idx)) === voiceSelect.value
      );
      if (chosenVoice) {
        utterance.voice = chosenVoice;
        utterance.lang = chosenVoice.lang;
      }
    }

    window.speechSynthesis.speak(utterance);
  });
}

if (stopBtn) {
  stopBtn.addEventListener("click", () => {
    window.speechSynthesis.cancel();
  });
}

    // --- MODUŁ 3: KALKULATOR ---
    // 1. Kalkulator klawiszowy (jak w Windows)
    const winDisplay = document.getElementById("winDisplay");
    const winExpr = document.getElementById("winExpr");

    let winCurrent = "0";
    let winPrev = null;
    let winOp = null;
    let winResetNext = false;

    const opSymbols = { "+": "+", "-": "-", "mul": "×", "div": "÷" };

    function updateWinDisplay() {
      winDisplay.textContent = winCurrent;
      if (winPrev !== null && winOp) {
        winExpr.textContent = `${winPrev} ${opSymbols[winOp]}`;
      } else {
        winExpr.textContent = "";
      }
    }

    function applyWinOp(a, b, op) {
      if (op === "+") return a + b;
      if (op === "-") return a - b;
      if (op === "mul") return a * b;
      if (op === "div") return b === 0 ? NaN : a / b;
      return b;
    }

    document.querySelectorAll(".win-key").forEach((btn) => {
      btn.addEventListener("click", () => {
        const digit = btn.dataset.digit;
        const op = btn.dataset.op;
        const action = btn.dataset.action;

        if (action === "clear") {
          winCurrent = "0";
          winPrev = null;
          winOp = null;
          winResetNext = false;
          updateWinDisplay();
          return;
        }

        if (action === "back") {
          if (winResetNext) {
            winCurrent = "0";
            winResetNext = false;
          } else if (winCurrent.length > 1) {
            winCurrent = winCurrent.slice(0, -1);
          } else {
            winCurrent = "0";
          }
          updateWinDisplay();
          return;
        }

        if (digit !== undefined) {
          if (winResetNext) {
            winCurrent = digit === "." ? "0." : digit;
            winResetNext = false;
          } else if (digit === ".") {
            if (!winCurrent.includes(".")) {
              winCurrent += ".";
            }
          } else {
            winCurrent = winCurrent === "0" ? digit : winCurrent + digit;
          }
          updateWinDisplay();
          return;
        }

        if (op) {
          const currVal = parseFloat(winCurrent);
          if (winPrev !== null && winOp && !winResetNext) {
            const calcVal = applyWinOp(winPrev, currVal, winOp);
            if (Number.isNaN(calcVal) || !Number.isFinite(calcVal)) {
              winCurrent = "Błąd";
              winPrev = null;
              winOp = null;
              winResetNext = true;
              updateWinDisplay();
              return;
            }
            winPrev = Number(calcVal.toPrecision(12));
            winCurrent = String(winPrev);
          } else if (!Number.isNaN(currVal)) {
            winPrev = currVal;
          }
          winOp = op;
          winResetNext = true;
          updateWinDisplay();
          return;
        }

        if (action === "equals") {
          if (winPrev === null || !winOp) return;
          const currVal = parseFloat(winCurrent);
          const calcVal = applyWinOp(winPrev, currVal, winOp);
          winExpr.textContent = `${winPrev} ${opSymbols[winOp]} ${currVal} =`;
          if (Number.isNaN(calcVal) || !Number.isFinite(calcVal)) {
            winCurrent = "Błąd";
          } else {
            winCurrent = String(Number(calcVal.toPrecision(12)));
          }
          winPrev = null;
          winOp = null;
          winResetNext = true;
          winDisplay.textContent = winCurrent;
        }
      });
    });

   (function () {
  function fmtNum(n) {
    if (!Number.isFinite(n)) return null;
    const rounded = Number(n.toFixed(6));
    return Object.is(rounded, -0) ? 0 : rounded;
  }

  const rootCombineOp = document.getElementById("rootCombineOp");
  const secondRootBox = document.getElementById("secondRootBox");
  const rootOpBadge = document.getElementById("rootOpBadge");

  const opSymbolMap = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷"
  };

  function syncSecondRootState() {
    if (!rootCombineOp || !secondRootBox) return;
    const op = rootCombineOp.value;
    const hasSecond = op !== "none";

    secondRootBox.style.display = hasSecond ? "inline-flex" : "none";
    if (rootOpBadge) {
      rootOpBadge.style.display = hasSecond ? "inline-block" : "none";
      rootOpBadge.textContent = opSymbolMap[op] || "";
    }
  }

  if (rootCombineOp) {
    rootCombineOp.addEventListener("change", syncSecondRootState);
    syncSecondRootState();
  }

  function evalSingleRoot(mult, deg, base) {
    if (Number.isNaN(mult) || Number.isNaN(deg) || Number.isNaN(base)) {
      return { error: "Uzupełnij wszystkie pola pierwiastka." };
    }
    if (!Number.isInteger(deg) || deg < 1) {
      return { error: "Stopień pierwiastka musi być liczbą całkowitą ≥ 1." };
    }
    if (base < 0 && deg % 2 === 0) {
      return { error: `Pierwiastek ${deg}. stopnia z liczby ujemnej nie istnieje w ℝ.` };
    }
    const rootVal = base < 0 ? -Math.pow(Math.abs(base), 1 / deg) : Math.pow(base, 1 / deg);
    return { value: mult * rootVal };
  }

  const rootCalcBtn = document.getElementById("rootCalcBtn");
  if (rootCalcBtn) {
    rootCalcBtn.addEventListener("click", () => {
      const out = document.getElementById("rootResult");
      const m1 = parseFloat(document.getElementById("r1Mult").value);
      const d1 = parseInt(document.getElementById("r1Deg").value, 10);
      const b1 = parseFloat(document.getElementById("r1Base").value);

      const res1 = evalSingleRoot(m1, d1, b1);
      if (res1.error) {
        out.textContent = res1.error;
        return;
      }

      const op = rootCombineOp.value;
      if (op === "none") {
        out.textContent = `Wynik: ${fmtNum(res1.value)}`;
        return;
      }

      const m2 = parseFloat(document.getElementById("r2Mult").value);
      const d2 = parseInt(document.getElementById("r2Deg").value, 10);
      const b2 = parseFloat(document.getElementById("r2Base").value);

      const res2 = evalSingleRoot(m2, d2, b2);
      if (res2.error) {
        out.textContent = res2.error;
        return;
      }

      let total;
      if (op === "+") total = res1.value + res2.value;
      else if (op === "-") total = res1.value - res2.value;
      else if (op === "*") total = res1.value * res2.value;
      else if (op === "/") {
        if (res2.value === 0) {
          out.textContent = "Nie można dzielić przez 0.";
          return;
        }
        total = res1.value / res2.value;
      }

      out.textContent = `Wynik: ${fmtNum(total)}`;
    });
  }

  // Potęgowanie
  (function () {
  const modeSelect = document.getElementById("powModeSelect");
  const boxes = {
    pow: document.getElementById("powBoxStandard"),
    fracPow: document.getElementById("powBoxFrac"),
    fracToInt: document.getElementById("powBoxFracToInt"),
    fracToFrac: document.getElementById("powBoxFracToFrac"),
    rootToInt: document.getElementById("powBoxRootToInt"),
    formulas: document.getElementById("powBoxFormulas")
  };
  const calcBtn = document.getElementById("powCalcBtn");
  const out = document.getElementById("powResult");

  function fmt(n) {
    if (!Number.isFinite(n)) return null;
    const r = Number(n.toFixed(6));
    return Object.is(r, -0) ? 0 : r;
  }

  function gcd(a, b) {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    while (b !== 0) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a || 1;
  }

  function formatFrac(num, den) {
    if (den === 0) return null;
    if (den < 0) {
      num = -num;
      den = -den;
    }
    if (num === 0) return "0";
    if (Number.isInteger(num) && Number.isInteger(den)) {
      const d = gcd(num, den);
      const rn = num / d;
      const rd = den / d;
      return rd === 1 ? `${rn}` : `${rn}/${rd}`;
    }
    return `${fmt(num)}/${fmt(den)}`;
  }

  function termWithSign(coeff, suffix, isFirst) {
    const c = fmt(coeff);
    if (c === null || c === 0) return "";
    const absC = Math.abs(c);
    const sign = c > 0 ? (isFirst ? "" : " + ") : (isFirst ? "-" : " - ");
    const coeffStr = (suffix && absC === 1) ? "" : `${absC}`;
    return `${sign}${coeffStr}${suffix}`;
  }

  function syncPowMode() {
    if (!modeSelect) return;
    const m = modeSelect.value;
    Object.keys(boxes).forEach((key) => {
      if (boxes[key]) {
        boxes[key].style.display = key === m ? "flex" : "none";
      }
    });
    out.textContent = "";
  }

  if (modeSelect) {
    modeSelect.addEventListener("change", syncPowMode);
    syncPowMode();
  }

  if (calcBtn) {
    calcBtn.addEventListener("click", () => {
      const m = modeSelect.value;

      if (m === "pow") {
        const a = parseFloat(document.getElementById("powBase").value);
        const b = parseFloat(document.getElementById("powExp").value);
        if (Number.isNaN(a) || Number.isNaN(b)) {
          out.textContent = "Wpisz podstawę i wykładnik.";
          return;
        }
        const res = Math.pow(a, b);
        if (!Number.isFinite(res)) {
          out.textContent = "Wynik nie należy do liczb rzeczywistych.";
          return;
        }
        out.textContent = `Wynik: ${fmt(res)}`;
        return;
      }

      if (m === "fracPow") {
        const a = parseFloat(document.getElementById("powFracBase").value);
        const num = parseFloat(document.getElementById("powFracNum").value);
        const den = parseFloat(document.getElementById("powFracDen").value);
        if (Number.isNaN(a) || Number.isNaN(num) || Number.isNaN(den)) {
          out.textContent = "Uzupełnij podstawę, licznik i mianownik.";
          return;
        }
        if (den === 0) {
          out.textContent = "Mianownik wykładnika nie może być równy 0.";
          return;
        }
        const res = Math.pow(a, num / den);
        if (!Number.isFinite(res)) {
          out.textContent = "Wynik nie należy do liczb rzeczywistych.";
          return;
        }
        out.textContent = `Wynik (${a}^(${fmt(num)}/${fmt(den)})): ${fmt(res)}`;
        return;
      }

      if (m === "fracToInt") {
        const p = parseInt(document.getElementById("f2iNum").value, 10);
        const q = parseInt(document.getElementById("f2iDen").value, 10);
        const k = parseInt(document.getElementById("f2iExp").value, 10);
        if (Number.isNaN(p) || Number.isNaN(q) || Number.isNaN(k)) {
          out.textContent = "Wpisz całkowite p, q oraz wykładnik k.";
          return;
        }
        if (q === 0) {
          out.textContent = "Mianownik ułamka nie może być równy 0.";
          return;
        }
        if (p === 0 && k < 0) {
          out.textContent = "Nie można podnieść zera do ujemnej potęgi.";
          return;
        }

        let resNum, resDen;
        if (k >= 0) {
          resNum = Math.pow(p, k);
          resDen = Math.pow(q, k);
        } else {
          const absK = Math.abs(k);
          resNum = Math.pow(q, absK);
          resDen = Math.pow(p, absK);
        }

        const fracText = formatFrac(resNum, resDen);
        const decVal = resDen !== 0 ? fmt(resNum / resDen) : null;
        out.textContent = decVal !== null
          ? `Wynik: ${fracText} (dziesiętnie: ${decVal})`
          : "Nie można podzielić przez 0.";
        return;
      }

      if (m === "fracToFrac") {
        const p = parseFloat(document.getElementById("f2fBaseNum").value);
        const q = parseFloat(document.getElementById("f2fBaseDen").value);
        const num = parseFloat(document.getElementById("f2fExpNum").value);
        const den = parseFloat(document.getElementById("f2fExpDen").value);
        if ([p, q, num, den].some(Number.isNaN)) {
          out.textContent = "Uzupełnij oba ułamki (podstawę i wykładnik).";
          return;
        }
        if (q === 0 || den === 0) {
          out.textContent = "Żaden mianownik nie może być równy 0.";
          return;
        }
        const baseVal = p / q;
        const expVal = num / den;
        const res = Math.pow(baseVal, expVal);
        if (!Number.isFinite(res)) {
          out.textContent = "Wynik nie należy do liczb rzeczywistych.";
          return;
        }
        out.textContent = `Wynik (${fmt(baseVal)}^(${fmt(num)}/${fmt(den)})): ${fmt(res)}`;
        return;
      }

      if (m === "rootToInt") {
        const mult = parseFloat(document.getElementById("r2iMult").value);
        const deg = parseInt(document.getElementById("r2iDeg").value, 10);
        const base = parseFloat(document.getElementById("r2iBase").value);
        const k = parseInt(document.getElementById("r2iExp").value, 10);
        if ([mult, deg, base, k].some(Number.isNaN)) {
          out.textContent = "Uzupełnij mnożnik, stopień, liczbę i potęgę k.";
          return;
        }
        if (deg < 1) {
          out.textContent = "Stopień pierwiastka musi być ≥ 1.";
          return;
        }
        if (base < 0 && deg % 2 === 0) {
          out.textContent = "Pierwiastek parzystego stopnia z liczby ujemnej nie jest rzeczywisty.";
          return;
        }

        const multPow = Math.pow(mult, k);
        const rootVal = Math.pow(base, 1 / deg);
        const exactVal = Math.pow(rootVal, k);
        const combined = multPow * exactVal;

        // Gdy k jest wielokrotnością stopnia pierwiastka, pierwiastek znika całkowicie
        if (k % deg === 0) {
          const cleanInside = Math.pow(base, k / deg);
          out.textContent = `Wynik: ${fmt(multPow * cleanInside)}`;
          return;
        }

        const dec = fmt(combined);
        out.textContent = dec !== null
          ? `Wynik przybliżony: ${dec} (współczynnik przed potęgą: ${fmt(multPow)})`
          : "Wynik poza zakresem liczb rzeczywistych.";
        return;
      }

      if (m === "formulas") {
        const deg = parseInt(document.getElementById("formDegree").value, 10);
        const rawVar = (document.getElementById("formVar").value || "x").trim();
        const v = /^[a-zA-Z]$/.test(rawVar) ? rawVar : "x";
        const k = parseFloat(document.getElementById("formK").value);
        const xValRaw = document.getElementById("formVarVal").value;
        const hasXVal = xValRaw !== "" && !Number.isNaN(parseFloat(xValRaw));
        const xVal = hasXVal ? parseFloat(xValRaw) : null;

        if (Number.isNaN(k)) {
          out.textContent = `Wpisz liczbę k (np. 3 dla (${v} + 3)).`;
          return;
        }

        const fk = fmt(k);
        const kAbs = Math.abs(fk);
        const kSignPlus = fk >= 0 ? `+ ${fk}` : `- ${kAbs}`;
        const kSignMinus = fk >= 0 ? `- ${fk}` : `+ ${kAbs}`;

        if (deg === 2) {
          const sumExp = `${termWithSign(1, `${v}²`, true)}${termWithSign(2 * fk, v, false)}${termWithSign(fk * fk, "", false)}`;
          const diffExp = `${termWithSign(1, `${v}²`, true)}${termWithSign(-2 * fk, v, false)}${termWithSign(fk * fk, "", false)}`;
          const sqDiffExp = `${termWithSign(1, `${v}²`, true)}${termWithSign(-fk * fk, "", false)}`;

          const lines = [
            `<div>(${v} ${kSignPlus})² = <strong>${sumExp}</strong></div>`,
            `<div>(${v} ${kSignMinus})² = <strong>${diffExp}</strong></div>`,
            `<div>${v}² - (${fk})² = (${v} - ${fk})(${v} + ${fk}) = <strong>${sqDiffExp}</strong></div>`
          ];

          if (hasXVal) {
            lines.push(
              `<div style="margin-top: 6px; opacity: 0.9;">Dla ${v} = ${fmt(xVal)}: (${v}${kSignPlus})² = <strong>${fmt(Math.pow(xVal + k, 2))}</strong>, (${v}${kSignMinus})² = <strong>${fmt(Math.pow(xVal - k, 2))}</strong></div>`
            );
          }
          out.innerHTML = lines.join("");
          return;
        }

        if (deg === 3) {
          const sum3Exp = [
            termWithSign(1, `${v}³`, true),
            termWithSign(3 * fk, `${v}²`, false),
            termWithSign(3 * fk * fk, v, false),
            termWithSign(Math.pow(fk, 3), "", false)
          ].join("");

          const diff3Exp = [
            termWithSign(1, `${v}³`, true),
            termWithSign(-3 * fk, `${v}²`, false),
            termWithSign(3 * fk * fk, v, false),
            termWithSign(-Math.pow(fk, 3), "", false)
          ].join("");

          const sumCubesShort = `${v}³ + ${fmt(Math.pow(fk, 3))} = (${v} + ${fk})(${v}² ${termWithSign(-fk, v, true).trim()} + ${fmt(fk * fk)})`;
          const diffCubesShort = `${v}³ - ${fmt(Math.pow(fk, 3))} = (${v} - ${fk})(${v}² ${termWithSign(fk, v, true).trim()} + ${fmt(fk * fk)})`;

          const lines = [
            `<div>(${v} ${kSignPlus})³ = <strong>${sum3Exp}</strong></div>`,
            `<div>(${v} ${kSignMinus})³ = <strong>${diff3Exp}</strong></div>`,
            `<div>${sumCubesShort}</div>`,
            `<div>${diffCubesShort}</div>`
          ];

          if (hasXVal) {
            lines.push(
              `<div style="margin-top: 6px; opacity: 0.9;">Dla ${v} = ${fmt(xVal)}: (${v}${kSignPlus})³ = <strong>${fmt(Math.pow(xVal + k, 3))}</strong>, (${v}${kSignMinus})³ = <strong>${fmt(Math.pow(xVal - k, 3))}</strong></div>`
            );
          }
          out.innerHTML = lines.join("");
        }
      }
    });
  }
})();

  // Równania dowolnego stopnia f(x) = 0 (bisekcja + sieczne na szerokim zakresie)
  function compilePoly(raw) {
    let expr = raw.replace(/,/g, ".").replace(/\s+/g, "");
    if (expr.includes("=")) {
      const parts = expr.split("=");
      if (parts.length !== 2 || !parts[0] || !parts[1]) {
        throw new Error("Niepoprawny znak '='.");
      }
      expr = `(${parts[0]})-(${parts[1]})`;
    }
    expr = expr
      .replace(/(\d)(x)/gi, "$1*x")
      .replace(/\)(x)/gi, ")*x")
      .replace(/(x)\(/gi, "x*(")
      .replace(/\^/g, "**");

    if (!/^[0-9xX+\-*/().]+$/.test(expr)) {
      throw new Error("Użyj tylko liczb, x oraz znaków + - * / ^ ( ).");
    }
    return new Function("x", `"use strict"; return (${expr});`);
  }

  const eqCalcBtn = document.getElementById("eqCalcBtn");
  if (eqCalcBtn) {
    eqCalcBtn.addEventListener("click", () => {
      const raw = document.getElementById("eqInput").value.trim();
      const out = document.getElementById("eqResult");

      if (!raw) {
        out.textContent = "Wpisz równanie, np. x^2 - 5x + 6";
        return;
      }

      let f;
      try {
        f = compilePoly(raw);
        if (typeof f(1) !== "number") throw new Error("Błędny zapis.");
      } catch (err) {
        out.textContent = err.message || "Niepoprawny zapis równania.";
        return;
      }

      // Sprawdzenie, czy funkcja jest stała (np. 0 = 0 lub 5 = 0)
      const samples = [-7, -2, 0, 3, 11].map((v) => f(v));
      if (samples.every((v) => Math.abs(v - samples[0]) < 1e-12)) {
        out.textContent = Math.abs(samples[0]) < 1e-9
          ? "Równanie tożsamościowe (nieskończenie wiele rozwiązań)."
          : "Równanie sprzeczne (brak rozwiązań).";
        return;
      }

      const roots = [];
      const addRoot = (val) => {
        const clean = fmtNum(val);
        if (clean !== null && !roots.some((r) => Math.abs(r - clean) < 1e-4)) {
          roots.push(clean);
        }
      };

      // Skanowanie przedziału [-500, 500] z drobnym krokiem
      const minX = -500;
      const maxX = 500;
      const step = 0.25;

      for (let x = minX; x < maxX; x += step) {
        const x2 = x + step;
        const y1 = f(x);
        const y2 = f(x2);

        if (!Number.isFinite(y1) || !Number.isFinite(y2)) continue;

        if (Math.abs(y1) < 1e-9) {
          addRoot(x);
          continue;
        }

        // Zmiana znaku lub lokalne dotknięcie zera (pierwiastek parzystokrotny, np. (x-2)^2)
        if (y1 * y2 < 0) {
          let a = x;
          let b = x2;
          let fa = y1;
          for (let i = 0; i < 65; i++) {
            const mid = (a + b) / 2;
            const fm = f(mid);
            if (Math.abs(fm) < 1e-11) {
              a = b = mid;
              break;
            }
            if (fa * fm < 0) {
              b = mid;
            } else {
              a = mid;
              fa = fm;
            }
          }
          addRoot((a + b) / 2);
        } else {
          // Szukanie minimum |f(x)| na kroku dla pierwiastków podwójnych typu x^2 - 4x + 4
          const mid = (x + x2) / 2;
          const ym = f(mid);
          if (Math.abs(ym) < Math.abs(y1) && Math.abs(ym) < Math.abs(y2)) {
            let l = x;
            let r = x2;
            for (let i = 0; i < 50; i++) {
              const m1 = l + (r - l) / 3;
              const m2 = r - (r - l) / 3;
              if (Math.abs(f(m1)) < Math.abs(f(m2))) r = m2;
              else l = m1;
            }
            const cand = (l + r) / 2;
            if (Math.abs(f(cand)) < 1e-6) addRoot(cand);
          }
        }
      }

      roots.sort((a, b) => a - b);

      if (roots.length === 0) {
        out.textContent = "Brak rozwiązań rzeczywistych (w przedziale [-500, 500]).";
      } else if (roots.length === 1) {
        out.textContent = `Rozwiązanie: x = ${roots[0]}`;
      } else {
        out.textContent = `Rozwiązania: ${roots.map((r, idx) => `x${idx + 1} = ${r}`).join(", ")}`;
      }
    });
  }
})();

    // 3. Ułamki zwykłe (z NWD do skracania)
    function nwd(a, b) {
      a = Math.abs(a);
      b = Math.abs(b);
      while (b !== 0) {
        const t = b;
        b = a % b;
        a = t;
      }
      return a || 1;
    }

    document.getElementById("fracCalcBtn").addEventListener("click", () => {
      const n1 = parseInt(document.getElementById("f1Num").value, 10);
      const d1 = parseInt(document.getElementById("f1Den").value, 10);
      const n2 = parseInt(document.getElementById("f2Num").value, 10);
      const d2 = parseInt(document.getElementById("f2Den").value, 10);
      const op = document.getElementById("fracOp").value;
      const out = document.getElementById("fracResult");

      if ([n1, d1, n2, d2].some(v => Number.isNaN(v))) {
        out.textContent = "Wpisz wszystkie liczniki i mianowniki.";
        return;
      }
      if (d1 === 0 || d2 === 0) {
        out.textContent = "Mianownik nie może być równy 0.";
        return;
      }

      let resNum, resDen;
      if (op === "+") {
        resNum = n1 * d2 + n2 * d1;
        resDen = d1 * d2;
      } else if (op === "-") {
        resNum = n1 * d2 - n2 * d1;
        resDen = d1 * d2;
      } else if (op === "mul") {
        resNum = n1 * n2;
        resDen = d1 * d2;
      } else if (op === "div") {
        if (n2 === 0) {
          out.textContent = "Nie można dzielić przez ułamek równy 0.";
          return;
        }
        resNum = n1 * d2;
        resDen = d1 * n2;
      }

      if (resDen < 0) {
        resNum = -resNum;
        resDen = -resDen;
      }

      const divisor = nwd(resNum, resDen);
      const simpleNum = resNum / divisor;
      const simpleDen = resDen / divisor;

      const decimal = Number((simpleNum / simpleDen).toPrecision(8));
      out.textContent = `Wynik: ${simpleNum}/${simpleDen} (dziesiętnie: ${decimal})`;
    });
// --- MODUŁ 4: WYKRES FUNKCJI (OD ZERA, Z PRZYCIĄGANIEM DO PUNKTÓW I OSOBNYM g(x)) ---
const plotState = {
  centerX: 0,
  centerY: 0,
  pxPerUnit: 45,
  isDragging: false,
  wasDragged: false,
  dragStartPx: 0,
  dragStartPy: 0,
  dragStartCenterX: 0,
  dragStartCenterY: 0,
  hoverPoint: null,
  selectedPoint: null
};

function compileMathFunction(expr) {
  const cleaned = String(expr || "").trim();
  if (!cleaned) return null;

  const normalized = cleaned
    .replace(/\^/g, "**")
    .replace(/\bsqrt\s*\(/gi, "Math.sqrt(")
    .replace(/\babs\s*\(/gi, "Math.abs(")
    .replace(/\bsin\s*\(/gi, "Math.sin(")
    .replace(/\bcos\s*\(/gi, "Math.cos(")
    .replace(/\btan\s*\(/gi, "Math.tan(")
    .replace(/\blog\s*\(/gi, "Math.log10(")
    .replace(/\bln\s*\(/gi, "Math.log(")
    .replace(/\bexp\s*\(/gi, "Math.exp(")
    .replace(/\bpi\b/gi, "Math.PI")
    .replace(/\be\b/g, "Math.E")
    // Domyślne mnożenie przy nawiasach i x: np. 2x -> 2*x, (x+1)(x-1) -> (x+1)*(x-1)
    .replace(/(\d)(x|\()/gi, "$1*$2")
    .replace(/(\))(\d|x|\()/gi, "$1*$2")
    .replace(/\bx\s*\(/gi, "x*(");

  if (/[^0-9xX+\-*/().\s*A-Za-z]/.test(normalized)) {
    throw new Error("Niepoprawne znaki we wzorze");
  }

  const fn = new Function("x", `"use strict"; return (${normalized});`);
  const testVal = fn(1);
  if (typeof testVal !== "number" || Number.isNaN(testVal) && normalized.includes("NaN")) {
    throw new Error("Błędny wynik funkcji");
  }

  return (x) => {
    try {
      const y = fn(x);
      return typeof y === "number" && Number.isFinite(y) ? y : NaN;
    } catch {
      return NaN;
    }
  };
}

function getCompiledFunctions() {
  const errBox = document.getElementById("plotError");
  if (errBox) errBox.textContent = "";

  const f1El = document.getElementById("func1Input");
  const f2El = document.getElementById("func2Input");
  const expr1 = f1El ? f1El.value : "";
  const expr2 = f2El ? f2El.value : "";

  let fn1 = null;
  let fn2 = null;

  try {
    fn1 = compileMathFunction(expr1);
  } catch {
    if (errBox) {
      errBox.textContent = "Błąd we wzorze f(x). Sprawdź nawiasy i działania (np. x^2 - 4).";
    }
  }

  try {
    fn2 = compileMathFunction(expr2);
  } catch {
    if (errBox && !errBox.textContent) {
      errBox.textContent = "Błąd we wzorze g(x). Sprawdź nawiasy i działania (np. x + 2).";
    }
  }

  return { fn1, fn2, expr1, expr2 };
}

function getNiceGridStep(pxPerUnit) {
  const targetPx = 70;
  const rawStep = targetPx / Math.max(pxPerUnit, 1);
  const power = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const fraction = rawStep / power;

  if (fraction <= 1) return 1 * power;
  if (fraction <= 2) return 2 * power;
  if (fraction <= 5) return 5 * power;
  return 10 * power;
}

function resizePlotCanvas() {
  const canvas = document.getElementById("plotCanvas");
  if (!canvas) return { width: 460, height: 520, dpr: 1 };

  const rect = canvas.getBoundingClientRect();
  const cssWidth = rect.width > 20 ? rect.width : 460;
  const cssHeight = rect.height > 20 ? rect.height : 520;
  const dpr = window.devicePixelRatio || 1;

  const targetW = Math.round(cssWidth * dpr);
  const targetH = Math.round(cssHeight * dpr);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  return { width: cssWidth, height: cssHeight, dpr };
}

function formatNum(val) {
  if (!Number.isFinite(val)) return "brak";
  if (Math.abs(val - Math.round(val)) < 1e-6) return String(Math.round(val));
  return Number(val.toFixed(2)).toString();
}

function snapPlotPoint(rawX, rawY, fn1, fn2, pxPerUnit) {
  const snapCheckbox = document.getElementById("snapToNicePoints");
  const snapEnabled = snapCheckbox ? snapCheckbox.checked : true;

  if (!snapEnabled) {
    return {
      x: Number(rawX.toFixed(2)),
      y: Number(rawY.toFixed(2)),
      snappedToCurve: false,
      curveName: null
    };
  }

  // 1. Najpierw szukaj punktów z całkowitym x leżących blisko kursora na f(x) lub g(x)
  const maxPxDist = 18;
  const minX = Math.floor(rawX) - 2;
  const maxX = Math.ceil(rawX) + 2;
  let bestHit = null;

  for (let ix = minX; ix <= maxX; ix++) {
    const candidates = [
      { name: "f(x)", y: typeof fn1 === "function" ? fn1(ix) : NaN },
      { name: "g(x)", y: typeof fn2 === "function" ? fn2(ix) : NaN }
    ];

    for (const c of candidates) {
      if (!Number.isFinite(c.y)) continue;
      const dxPx = (ix - rawX) * pxPerUnit;
      const dyPx = (rawY - c.y) * pxPerUnit;
      const distPx = Math.hypot(dxPx, dyPx);

      if (distPx <= maxPxDist && (!bestHit || distPx < bestHit.distPx)) {
        const cleanY = Math.abs(c.y - Math.round(c.y)) < 1e-6 ? Math.round(c.y) : Number(c.y.toFixed(2));
        bestHit = {
          x: ix,
          y: cleanY,
          snappedToCurve: true,
          curveName: c.name,
          distPx
        };
      }
    }
  }

  if (bestHit) {
    return {
      x: bestHit.x,
      y: bestHit.y,
      snappedToCurve: true,
      curveName: bestHit.curveName
    };
  }

  // 2. W przeciwnym razie przyciągaj do pełnych (lub połówkowych przy dużym zbliżeniu) współrzędnych
  const gridStep = pxPerUnit >= 80 ? 0.5 : 1;
  const snappedX = Number((Math.round(rawX / gridStep) * gridStep).toFixed(2));
  const snappedY = Number((Math.round(rawY / gridStep) * gridStep).toFixed(2));

  return {
    x: snappedX,
    y: snappedY,
    snappedToCurve: false,
    curveName: null
  };
}

function drawCurve(ctx, fn, color, w, h, scale, toPxX, toPxY) {
  if (typeof fn !== "function") return;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();

  let penDown = false;
  let prevY = NaN;
  const stepPx = 2;

  for (let px = 0; px <= w; px += stepPx) {
    const mathX = plotState.centerX + (px - w / 2) / scale;
    const mathY = fn(mathX);

    if (!Number.isFinite(mathY) || Math.abs(mathY) > 1e6) {
      penDown = false;
      prevY = NaN;
      continue;
    }

    // Przerwij linię przy gwałtownym skoku (np. asymptota 1/x)
    if (Number.isFinite(prevY) && Math.abs(mathY - prevY) * scale > h * 1.5) {
      penDown = false;
    }

    const py = toPxY(mathY);
    if (py < -h * 2 || py > h * 3) {
      penDown = false;
      prevY = mathY;
      continue;
    }

    if (!penDown) {
      ctx.moveTo(px, py);
      penDown = true;
    } else {
      ctx.lineTo(px, py);
    }
    prevY = mathY;
  }

  ctx.stroke();
  ctx.restore();
}

function drawPointMarker(ctx, pt, toPxX, toPxY, isSelected) {
  if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return;

  const cx = toPxX(pt.x);
  const cy = toPxY(pt.y);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, isSelected ? 7 : 5, 0, Math.PI * 2);
  ctx.fillStyle = isSelected ? "#22c55e" : pt.snappedToCurve ? "#38bdf8" : "#facc15";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#0b0e14";
  ctx.stroke();

  const tag = pt.snappedToCurve ? `${pt.curveName} (${formatNum(pt.x)}, ${formatNum(pt.y)})` : `(${formatNum(pt.x)}, ${formatNum(pt.y)})`;
  ctx.font = "12px sans-serif";
  ctx.fillStyle = "#f8fafc";
  ctx.fillText(tag, cx + 10, cy - 8);
  ctx.restore();
}

function updatePlotReadout(pt, fn1, fn2) {
  const readout = document.getElementById("plotReadout");
  if (!readout || !pt) return;

  const fVal = typeof fn1 === "function" ? fn1(pt.x) : NaN;
  const gVal = typeof fn2 === "function" ? fn2(pt.x) : NaN;

  let line2 = `<strong>f(${formatNum(pt.x)}) = ${formatNum(fVal)}</strong>`;
  if (typeof fn2 === "function") {
    line2 += ` &nbsp;|&nbsp; <strong>g(${formatNum(pt.x)}) = ${formatNum(gVal)}</strong>`;
  }

  const snapInfo = pt.snappedToCurve
    ? `Przyciągnięto do wykresu <strong>${pt.curveName}</strong>`
    : `Punkt siatki`;

  readout.innerHTML = `
    <div>Punkt: <strong>(${formatNum(pt.x)}, ${formatNum(pt.y)})</strong> &mdash; ${snapInfo}</div>
    <div>${line2}</div>
  `;
}

function drawFunctionPlot() {
  const canvas = document.getElementById("plotCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const { width: w, height: h, dpr } = resizePlotCanvas();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const { fn1, fn2 } = getCompiledFunctions();
  const scale = plotState.pxPerUnit;

  const xMin = plotState.centerX - w / (2 * scale);
  const xMax = plotState.centerX + w / (2 * scale);
  const yMin = plotState.centerY - h / (2 * scale);
  const yMax = plotState.centerY + h / (2 * scale);

  const toPxX = (x) => w / 2 + (x - plotState.centerX) * scale;
  const toPxY = (y) => h / 2 - (y - plotState.centerY) * scale;

  ctx.fillStyle = "#0b0e14";
  ctx.fillRect(0, 0, w, h);

  // Siatka
  const step = getNiceGridStep(scale);
  ctx.strokeStyle = "#1a2232";
  ctx.lineWidth = 1;

  const startX = Math.floor(xMin / step) * step;
  for (let x = startX; x <= xMax + step; x += step) {
    const px = Math.round(toPxX(x)) + 0.5;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, h);
    ctx.stroke();
  }

  const startY = Math.floor(yMin / step) * step;
  for (let y = startY; y <= yMax + step; y += step) {
    const py = Math.round(toPxY(y)) + 0.5;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(w, py);
    ctx.stroke();
  }

  // Osie OX i OY
  const yAxisPx = toPxY(0);
  const xAxisPx = toPxX(0);

  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 1.6;

  if (yAxisPx >= 0 && yAxisPx <= h) {
    const y0 = Math.round(yAxisPx) + 0.5;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    ctx.lineTo(w, y0);
    ctx.stroke();
  }

  if (xAxisPx >= 0 && xAxisPx <= w) {
    const x0 = Math.round(xAxisPx) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0, h);
    ctx.stroke();
  }

  // Podpisy jednostek na osiach
  ctx.fillStyle = "#94a3b8";
  ctx.font = "11px sans-serif";
  for (let x = startX; x <= xMax + step; x += step) {
    if (Math.abs(x) < 1e-9) continue;
    const px = toPxX(x);
    const labelY = Math.min(Math.max(yAxisPx + 14, 14), h - 6);
    ctx.fillText(formatNum(x), px + 3, labelY);
  }
  for (let y = startY; y <= yMax + step; y += step) {
    if (Math.abs(y) < 1e-9) continue;
    const py = toPxY(y);
    const labelX = Math.min(Math.max(xAxisPx + 6, 4), w - 28);
    ctx.fillText(formatNum(y), labelX, py - 3);
  }

  // Wykresy f(x) i g(x)
  drawCurve(ctx, fn1, "#38bdf8", w, h, scale, toPxX, toPxY);
  drawCurve(ctx, fn2, "#f97316", w, h, scale, toPxX, toPxY);

  // Punkt pod kursorem i punkt zaznaczony kliknięciem
  if (plotState.hoverPoint) {
    drawPointMarker(ctx, plotState.hoverPoint, toPxX, toPxY, false);
  }
  if (plotState.selectedPoint) {
    drawPointMarker(ctx, plotState.selectedPoint, toPxX, toPxY, true);
  }
}

function initFunctionPlotEvents() {
  const canvas = document.getElementById("plotCanvas");
  const plotBtn = document.getElementById("plotBtn");
  const plotFunc2Btn = document.getElementById("plotFunc2Btn");
  const func1Input = document.getElementById("func1Input");
  const func2Input = document.getElementById("func2Input");
  const snapCheckbox = document.getElementById("snapToNicePoints");
  const checkCustomPointBtn = document.getElementById("checkCustomPointBtn");
  const customXInput = document.getElementById("customXInput");
  const customYInput = document.getElementById("customYInput");
  const errBox = document.getElementById("plotError");

  if (plotBtn) {
    plotBtn.addEventListener("click", () => {
      drawFunctionPlot();
    });
  }

  if (plotFunc2Btn) {
    plotFunc2Btn.addEventListener("click", () => {
      if (!func2Input || !func2Input.value.trim()) {
        if (errBox) {
          errBox.textContent = "Wpisz wzór funkcji g(x), np. x + 2 albo -x^2 + 4.";
        }
        if (func2Input) func2Input.focus();
        return;
      }
      drawFunctionPlot();
    });
  }

  [func1Input, func2Input].forEach((el) => {
    if (el) {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter") drawFunctionPlot();
      });
    }
  });

  if (snapCheckbox) {
    snapCheckbox.addEventListener("change", () => {
      drawFunctionPlot();
    });
  }

  if (checkCustomPointBtn) {
    checkCustomPointBtn.addEventListener("click", () => {
      const xVal = parseFloat(customXInput ? customXInput.value : "");
      if (!Number.isFinite(xVal)) return;

      const { fn1, fn2 } = getCompiledFunctions();
      const rawY = customYInput && customYInput.value !== ""
        ? parseFloat(customYInput.value)
        : (typeof fn1 === "function" && Number.isFinite(fn1(xVal)) ? fn1(xVal) : 0);

      plotState.selectedPoint = {
        x: xVal,
        y: Number.isFinite(rawY) ? rawY : 0,
        snappedToCurve: false,
        curveName: null
      };
      updatePlotReadout(plotState.selectedPoint, fn1, fn2);
      drawFunctionPlot();
    });
  }

  if (!canvas) return;

  const getSnappedFromEvent = (e) => {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const rawX = plotState.centerX + (px - rect.width / 2) / plotState.pxPerUnit;
    const rawY = plotState.centerY - (py - rect.height / 2) / plotState.pxPerUnit;
    const { fn1, fn2 } = getCompiledFunctions();
    const pt = snapPlotPoint(rawX, rawY, fn1, fn2, plotState.pxPerUnit);
    return { pt, fn1, fn2 };
  };

  canvas.addEventListener("mousedown", (e) => {
    plotState.isDragging = true;
    plotState.wasDragged = false;
    plotState.dragStartPx = e.clientX;
    plotState.dragStartPy = e.clientY;
    plotState.dragStartCenterX = plotState.centerX;
    plotState.dragStartCenterY = plotState.centerY;
    canvas.style.cursor = "grabbing";
  });

  window.addEventListener("mousemove", (e) => {
    if (plotState.isDragging) {
      const dxPx = e.clientX - plotState.dragStartPx;
      const dyPx = e.clientY - plotState.dragStartPy;
      if (Math.hypot(dxPx, dyPx) > 4) {
        plotState.wasDragged = true;
      }
      plotState.centerX = plotState.dragStartCenterX - dxPx / plotState.pxPerUnit;
      plotState.centerY = plotState.dragStartCenterY + dyPx / plotState.pxPerUnit;
      drawFunctionPlot();
    }
  });

  window.addEventListener("mouseup", () => {
    if (plotState.isDragging) {
      plotState.isDragging = false;
      canvas.style.cursor = "grab";
    }
  });

  canvas.addEventListener("mousemove", (e) => {
    if (plotState.isDragging) return;
    const { pt, fn1, fn2 } = getSnappedFromEvent(e);
    plotState.hoverPoint = pt;
    updatePlotReadout(pt, fn1, fn2);
    drawFunctionPlot();
  });

  canvas.addEventListener("mouseleave", () => {
    plotState.hoverPoint = null;
    drawFunctionPlot();
  });

  canvas.addEventListener("click", (e) => {
    if (plotState.wasDragged) {
      plotState.wasDragged = false;
      return;
    }
    const { pt, fn1, fn2 } = getSnappedFromEvent(e);
    plotState.selectedPoint = pt;
    if (customXInput) customXInput.value = formatNum(pt.x);
    if (customYInput) customYInput.value = formatNum(pt.y);
    updatePlotReadout(pt, fn1, fn2);
    drawFunctionPlot();
  });

  canvas.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;

      const beforeX = plotState.centerX + (px - rect.width / 2) / plotState.pxPerUnit;
      const beforeY = plotState.centerY - (py - rect.height / 2) / plotState.pxPerUnit;

      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      plotState.pxPerUnit = Math.min(Math.max(plotState.pxPerUnit * factor, 12), 250);

      plotState.centerX = beforeX - (px - rect.width / 2) / plotState.pxPerUnit;
      plotState.centerY = beforeY + (py - rect.height / 2) / plotState.pxPerUnit;

      drawFunctionPlot();
    },
    { passive: false }
  );

  window.addEventListener("resize", () => {
    drawFunctionPlot();
  });

  // Narysuj wykres od razu przy starcie
  drawFunctionPlot();
}

initFunctionPlotEvents();
    // --- MODUŁ 5: KONWERTER JEDNOSTEK ---
const UNIT_CATEGORIES = {
  length: {
    label: "Długość",
    baseUnit: "m",
    units: {
      pm: { name: "Pikometr (pm)", factor: 1e-12 },
      nm: { name: "Nanometr (nm)", factor: 1e-9 },
      um: { name: "Mikrometr (µm)", factor: 1e-6 },
      mm: { name: "Milimetr (mm)", factor: 1e-3 },
      cm: { name: "Centymetr (cm)", factor: 1e-2 },
      dm: { name: "Decymetr (dm)", factor: 1e-1 },
      m:  { name: "Metr (m)", factor: 1 },
      km: { name: "Kilometr (km)", factor: 1e3 },
      in: { name: "Cal (in)", factor: 0.0254 },
      ft: { name: "Stopa (ft)", factor: 0.3048 },
      yd: { name: "Jard (yd)", factor: 0.9144 },
      mi: { name: "Mila (mi)", factor: 1609.344 }
    }
  },
  mass: {
    label: "Waga / Masa",
    baseUnit: "kg",
    units: {
      ng: { name: "Nanogram (ng)", factor: 1e-12 },
      ug: { name: "Mikrogram (µg)", factor: 1e-9 },
      mg: { name: "Miligram (mg)", factor: 1e-6 },
      g:  { name: "Gram (g)", factor: 1e-3 },
      kg: { name: "Kilogram (kg)", factor: 1 },
      t:  { name: "Tona (t)", factor: 1e3 },
      oz: { name: "Uncja (oz)", factor: 0.028349523125 },
      lb: { name: "Funt (lb)", factor: 0.45359237 }
    }
  },
  time: {
    label: "Czas",
    baseUnit: "s",
    units: {
      ns:  { name: "Nanosekunda (ns)", factor: 1e-9 },
      us:  { name: "Mikrosekunda (µs)", factor: 1e-6 },
      ms:  { name: "Milisekunda (ms)", factor: 1e-3 },
      s:   { name: "Sekunda (s)", factor: 1 },
      min: { name: "Minuta (min)", factor: 60 },
      h:   { name: "Godzina (h)", factor: 3600 },
      d:   { name: "Doba (d)", factor: 86400 }
    }
  },
  force: {
    label: "Siła",
    baseUnit: "N",
    units: {
      uN: { name: "Mikroniuton (µN)", factor: 1e-6 },
      mN: { name: "Miliniuton (mN)", factor: 1e-3 },
      N:  { name: "Niuton (N)", factor: 1 },
      kN: { name: "Kiloniuton (kN)", factor: 1e3 },
      MN: { name: "Meganiuton (MN)", factor: 1e6 },
      kgf:{ name: "Kilogram-siła (kgf)", factor: 9.80665 },
      lbf:{ name: "Funt-siła (lbf)", factor: 4.4482216152605 }
    }
  },
  acceleration: {
    label: "Przyspieszenie",
    baseUnit: "m/s²",
    units: {
      um_s2: { name: "Mikrometr/s² (µm/s²)", factor: 1e-6 },
      mm_s2: { name: "Milimetr/s² (mm/s²)", factor: 1e-3 },
      cm_s2: { name: "Centymetr/s² (cm/s² / Gal)", factor: 1e-2 },
      m_s2:  { name: "Metr/s² (m/s²)", factor: 1 },
      km_s2: { name: "Kilometr/s² (km/s²)", factor: 1e3 },
      g0:    { name: "Przyspieszenie ziemskie (g₀)", factor: 9.80665 }
    }
  }
};

const unitCategoryEl = document.getElementById("unitCategory");
const unitValueEl = document.getElementById("unitValue");
const unitFromEl = document.getElementById("unitFrom");
const unitToEl = document.getElementById("unitTo");
const unitSwapBtn = document.getElementById("unitSwapBtn");
const unitResultEl = document.getElementById("unitResult");
const unitBreakdownEl = document.getElementById("unitBreakdown");

function formatUnitNumber(num) {
  if (!Number.isFinite(num)) return "—";
  if (num === 0) return "0";
  const abs = Math.abs(num);
  if (abs < 1e-6 || abs >= 1e9) {
    return num.toExponential(6).replace(/\.?0+e/, "e");
  }
  return Number(num.toPrecision(8)).toString();
}

function populateUnitSelects() {
  if (!unitCategoryEl || !unitFromEl || !unitToEl) return;
  const catKey = unitCategoryEl.value;
  const cat = UNIT_CATEGORIES[catKey];
  if (!cat) return;

  const entries = Object.entries(cat.units);
  unitFromEl.innerHTML = "";
  unitToEl.innerHTML = "";

  for (const [key, info] of entries) {
    const optFrom = document.createElement("option");
    optFrom.value = key;
    optFrom.textContent = info.name;
    unitFromEl.appendChild(optFrom);

    const optTo = document.createElement("option");
    optTo.value = key;
    optTo.textContent = info.name;
    unitToEl.appendChild(optTo);
  }

  // Sensowne domyślne pary przy zmianie kategorii
  const defaults = {
    length: ["m", "cm"],
    mass: ["kg", "g"],
    time: ["s", "ms"],
    force: ["N", "kN"],
    acceleration: ["m/s²", "g0"]
  };
  const [defFrom, defTo] = defaults[catKey] || [entries[0][0], entries[1]?.[0] || entries[0][0]];
  if (cat.units[defFrom]) unitFromEl.value = defFrom;
  if (cat.units[defTo]) unitToEl.value = defTo;

  calculateUnits();
}

function calculateUnits() {
  if (!unitCategoryEl || !unitValueEl || !unitFromEl || !unitToEl || !unitResultEl) return;
  const cat = UNIT_CATEGORIES[unitCategoryEl.value];
  if (!cat) return;

  const val = parseFloat(unitValueEl.value);
  const fromUnit = cat.units[unitFromEl.value];
  const toUnit = cat.units[unitToEl.value];

  if (Number.isNaN(val) || !fromUnit || !toUnit) {
    unitResultEl.textContent = "Wpisz poprawną liczbę.";
    if (unitBreakdownEl) unitBreakdownEl.textContent = "";
    return;
  }

  const baseValue = val * fromUnit.factor;
  const converted = baseValue / toUnit.factor;

  unitResultEl.textContent = `${formatUnitNumber(val)} ${unitFromEl.value} = ${formatUnitNumber(converted)} ${unitToEl.value}`;

  if (unitBreakdownEl) {
    unitBreakdownEl.textContent = `Wartość bazowa (${cat.baseUnit}): ${formatUnitNumber(baseValue)} ${cat.baseUnit} • Współczynnik do bazy: ${formatUnitNumber(fromUnit.factor)} → ${formatUnitNumber(toUnit.factor)}`;
  }
}

if (unitCategoryEl) {
  unitCategoryEl.addEventListener("change", populateUnitSelects);
}
if (unitValueEl) {
  unitValueEl.addEventListener("input", calculateUnits);
}
if (unitFromEl) {
  unitFromEl.addEventListener("change", calculateUnits);
}
if (unitToEl) {
  unitToEl.addEventListener("change", calculateUnits);
}
if (unitSwapBtn && unitFromEl && unitToEl) {
  unitSwapBtn.addEventListener("click", () => {
    const temp = unitFromEl.value;
    unitFromEl.value = unitToEl.value;
    unitToEl.value = temp;
    calculateUnits();
  });
}
// --- MODUŁ 6: KONWERTER SYSTEMÓW LICZBOWYCH ---
(function () {
  

  const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  const inputEl = document.getElementById("nsInput");
  const fromSelect = document.getElementById("nsFromBase");
  const customFromEl = document.getElementById("nsCustomBase");
  const targetCustomEl = document.getElementById("nsTargetCustomBase");
  const convertBtn = document.getElementById("nsConvertBtn");
  const clearBtn = document.getElementById("nsClearBtn");
  const errorEl = document.getElementById("nsError");
  const resultsEl = document.getElementById("nsResults");

  const outBin = document.getElementById("nsOutBin");
  const outOct = document.getElementById("nsOutOct");
  const outDec = document.getElementById("nsOutDec");
  const outHex = document.getElementById("nsOutHex");
  const outCustom = document.getElementById("nsOutCustom");
  const customLabel = document.getElementById("nsCustomLabel");

  function syncFromBaseInput() {
    if (!fromSelect || !customFromEl) return;
    customFromEl.style.display = fromSelect.value === "custom" ? "inline-block" : "none";
  }

  if (fromSelect) {
    fromSelect.addEventListener("change", syncFromBaseInput);
    syncFromBaseInput();
  }

  function parseToDecimalValue(rawStr, base) {
    let s = rawStr.trim().toUpperCase().replace(/\s+/g, "").replace(",", ".");
    if (!s) return { error: "Wpisz liczbę do przeliczenia." };

    let sign = 1;
    if (s.startsWith("-")) {
      sign = -1;
      s = s.slice(1);
    } else if (s.startsWith("+")) {
      s = s.slice(1);
    }

    if (!s || s === ".") return { error: "Niepoprawny format liczby." };
    if (s.indexOf(".") !== s.lastIndexOf(".")) {
      return { error: "Liczba może mieć tylko jeden separator dziesiętny." };
    }

    const [intPartRaw, fracPartRaw = ""] = s.split(".");
    if (!intPartRaw && !fracPartRaw) return { error: "Niepoprawny format liczby." };

    const intPart = intPartRaw || "0";
    const validChars = DIGITS.slice(0, base);

    for (const ch of intPart + fracPartRaw) {
      if (!validChars.includes(ch)) {
        return { error: `Znak "${ch}" jest niedozwolony w systemie o podstawie ${base}.` };
      }
    }

    let intVal = 0;
    for (const ch of intPart) {
      intVal = intVal * base + DIGITS.indexOf(ch);
      if (!Number.isSafeInteger(intVal) && base === 10) {
        // Dla dużych liczb całkowitych w DEC użyjemy BigInt jeśli nie ma części ułamkowej
        if (!fracPartRaw) {
          return { bigIntVal: BigInt(sign === -1 ? "-" + intPart : intPart) };
        }
      }
    }

    let fracVal = 0;
    let power = base;
    for (const ch of fracPartRaw) {
      fracVal += DIGITS.indexOf(ch) / power;
      power *= base;
    }

    return { value: sign * (intVal + fracVal) };
  }

  function fromDecimalNumber(num, base, fracPlaces = 8) {
    if (Object.is(num, -0) || num === 0) return "0";
    const sign = num < 0 ? "-" : "";
    const absNum = Math.abs(num);

    let intPart = Math.floor(absNum);
    let fracPart = absNum - intPart;

    // Korekta drobnych błędów zmiennoprzecinkowych przy części ułamkowej
    if (1 - fracPart < 1e-12) {
      intPart += 1;
      fracPart = 0;
    }

    let intStr = "";
    if (intPart === 0) {
      intStr = "0";
    } else {
      let n = intPart;
      while (n > 0) {
        intStr = DIGITS[n % base] + intStr;
        n = Math.floor(n / base);
      }
    }

    if (fracPart < 1e-12 || fracPlaces <= 0) {
      return sign + intStr;
    }

    let fracStr = "";
    let rem = fracPart;
    for (let i = 0; i < fracPlaces; i++) {
      rem *= base;
      const digit = Math.floor(rem + 1e-12);
      fracStr += DIGITS[digit];
      rem -= digit;
      if (Math.abs(rem) < 1e-11) break;
    }

    fracStr = fracStr.replace(/0+$/, "");
    return fracStr ? `${sign}${intStr}.${fracStr}` : `${sign}${intStr}`;
  }

  function convertNumberSystem() {
    if (!inputEl || !fromSelect) return;
    errorEl.textContent = "";
    resultsEl.style.display = "none";

    const fromBase = fromSelect.value === "custom"
      ? parseInt(customFromEl.value, 10)
      : parseInt(fromSelect.value, 10);

    const targetCustomBase = parseInt(targetCustomEl.value, 10);

    if (Number.isNaN(fromBase) || fromBase < 2 || fromBase > 36) {
      errorEl.textContent = "Podstawa wejściowa musi być liczbą całkowitą od 2 do 36.";
      return;
    }

    if (Number.isNaN(targetCustomBase) || targetCustomBase < 2 || targetCustomBase > 36) {
      errorEl.textContent = "Dodatkowa podstawa docelowa musi być liczbą od 2 do 36.";
      return;
    }

    const parsed = parseToDecimalValue(inputEl.value, fromBase);
    if (parsed.error) {
      errorEl.textContent = parsed.error;
      return;
    }

    if (parsed.bigIntVal !== undefined) {
      const bi = parsed.bigIntVal;
      const isNeg = bi < 0n;
      const absBi = isNeg ? -bi : bi;
      const prefix = isNeg ? "-" : "";

      outBin.textContent = prefix + absBi.toString(2);
      outOct.textContent = prefix + absBi.toString(8);
      outDec.textContent = bi.toString(10);
      outHex.textContent = prefix + absBi.toString(16).toUpperCase();
      customLabel.textContent = String(targetCustomBase);
      outCustom.textContent = prefix + absBi.toString(targetCustomBase).toUpperCase();
      resultsEl.style.display = "block";
      return;
    }

    const val = parsed.value;
    const cleanDec = Number.isInteger(val) ? String(val) : String(Number(val.toFixed(8)));

    outBin.textContent = fromDecimalNumber(val, 2, 10);
    outOct.textContent = fromDecimalNumber(val, 8, 8);
    outDec.textContent = cleanDec;
    outHex.textContent = fromDecimalNumber(val, 16, 8);
    customLabel.textContent = String(targetCustomBase);
    outCustom.textContent = fromDecimalNumber(val, targetCustomBase, 8);
    resultsEl.style.display = "block";
  }

  if (convertBtn) {
    convertBtn.addEventListener("click", convertNumberSystem);
  }

  if (inputEl) {
    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        convertNumberSystem();
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      inputEl.value = "";
      errorEl.textContent = "";
      resultsEl.style.display = "none";
      inputEl.focus();
    });
  }
})();

populateUnitSelects();