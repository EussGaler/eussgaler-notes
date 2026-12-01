(() => {
  // 首页随记列表：每条直接写在同一行，未填写 source 时弹窗不显示出处行
  const phraseEntries = [
    { text: "我们的头脑比天空更辽阔。", source: "艾米莉·狄金森" },
    { text: "在大海中生存的鱼，不知晓陆上的世界。如若它们拥有智慧，也终将因此灭亡。拥有智慧之人才是最为愚蠢者。", source: "《命运石之门》" },
    { text: "复仇是一场愚蠢的游戏。", source: "《荒野大镖客：救赎 2》" },
    { text: "那是一个什么都没有，同时什么也不缺的世界。", source: "《魔法使之夜》" },
    { text: "祈祷就是思考人生的意义。", source: "路德维希·维特根斯坦《1914–1916 笔记》" },
    { text: "如果命运是一张蛛网，独立与自由就像蛛网上的蛛丝那般有迹可循。", source: "" },
    { text: "我们就像蝴蝶，翩翩起舞一天，却以为白昼即永恒。", source: "" },
    { text: "停止的时间又再次流动，我们会在绝无交汇的路上走下去。", source: "" },
    { text: "“把这些都统统忘掉，去过和别人一样的生活，但也不要被埋没了，坚强地活下去吧。”", source: "《CHAOS;CHILD》" },
    { text: "“‘自己和其他人不一样’虽然经常会有人这么说，但几乎都是错觉。大家是连这件事都察觉不到的情弱。”", source: "《CHAOS;CHILD》" },
    { text: "踏上舞台吧。", source: "《CHAOS;CHILD》" },
    { text: "小时候，我以为世界更加单纯一点。没有赢不了的游戏，努力就会有回报。", source: "《游戏人生 零》" },
    { text: "我们总会在今天的十字路口上陷入迷茫，无法径直去往明天。", source: "" },
    { text: "半吊子的诗篇或许会令人感到不快，但没人会嘲笑作者想要表达些什么的愿望。", source: "《伪币制造者》" },
    { text: "丰沛真诚的爱是一种粘稠的毒药。", source: "" },
    { text: "当一个灵魂深陷在虔信中，它逐渐就失去对现实的意义、趣味、需要与爱好。", source: "《伪币制造者》" },
    { text: "每一殷勤，每一矫饰，都期许着一条皱纹。", source: "《伪币制造者》" },
    { text: "生命进程等于记忆进程，多多记录能让自己更加长寿。", source: "" },
    { text: "只要能够活着，那就活下去吧。不要把活下去这件事想成是辛苦、可耻的。只要能活下去，就一定会遇到好事的。", source: "《narcissu》" },
    { text: "连抛下故乡的理由都搞不清，却爱上旅行的目的地，这并非正经人士能做到的事。", source: "《narcissu》" },
    { text: "有人全盘接受一切，实际上却什么都没得到；有人看似放弃了一切，实际上却没失去任何东西。", source: "《narcissu》" },
    { text: "后悔不是因为觉得而存在，而是为了消除而存在的。", source: "《narcissu》" },
    { text: "如果只属于今天的景色，能在回忆中永远美丽下去。留存至今的几处悔恨，与如群星般闪耀的日子，今后还会有吗？", source: "《魔法使之夜》" },
    { text: "丢掉的感情如何不是消失着的秋色？", source: "" },
    { text: "思考人生或许没意义，但不思考连人生都没有。", source: "" },
    { text: "信而不见的人是有福的。", source: "《圣经·约翰福音》" },
    { text: "我们的情人不过是随便借个名字，用幻想吹出来的肥皂泡。", source: "罗斯丹《西哈诺》" },
    { text: "通往地狱的道路是由善意铺满的。通往地狱的道路是由希望构成的。", source: "哈耶克" },
    { text: "绝望是给予沉溺在幸福之中的人类的特权。", source: "" },
    { text: "旷野和干旱之地必然欢喜，沙漠也必快乐，又像玫瑰盛开。", source: "《圣经·以赛亚书》" },
    { text: "有祈祷的话，也会有诅咒。", source: "《narcissu》" },
    { text: "故事与梦想，其本身一定就是意义所在。", source: "" },
    { text: "我们不是背负起罪恶再去选择相应的道路，而是应该在选择好的道路上背负起相应的罪恶。", source: "《narcissu》" },
    { text: "真正的理想主义不应该通过反复宣称自己具有理想主义来证明。", source: "" },
    { text: "我们究竟是在追求自己认可的价值，还是在追求能够让别人认可自己的价值？", source: "" },
    { text: "每一个概念都产生于对不相等之物的等同。", source: "弗里德里希·尼采《论道德以外的真理与谎言》" },
    { text: "在这个社会中，任何人的某项才能都可以找到相应的替代品。", source: "《PSYCHO-PASS》" },
    { text: "我相信我所走的是“自己的”路，是正路……如果宣过誓，就可以称作信仰了。", source: "《人间食粮》" },
    { text: "要知道“做得到”还是“做不到”很容易，但是决定“去做”还是“不去做”却很难，不同人的选择也会因人而异。", source: "" },
    { text: "所有的幸福都张开翅膀，离开我，冲向云霄。", source: "《人间食粮》" },
    { text: "我们总受语言的欺骗，因为语言强加给我们的逻辑，往往比生活实存的还要多。而我们身上最宝贵的，正是尚不可确定的东西。", source: "《人间食粮》" },
    { text: "不再把灯笼当作星星，我的天空并不会因此而黑暗；不再听凭幽灵牵着鼻子走，只喜爱现实的东西，我的意志也不会因此而衰退。", source: "《人间食粮》" },
    { text: "动物生活在现在时，感觉不到人所臆想的绝大多数痛苦……从自然万物到人类，生存的幸福远远超过痛苦。", source: "《人间食粮》" },
    { text: "没有定形的大海……惊涛骇浪向前推涌，波涛前后相随，轮番掀起同一处海水，却几乎没有使其推移。只有波涛的形状在运行，海水由一道波浪涌起，随即脱离，从不逐浪而去。每个浪头只在瞬间掀动同一处海水，随即穿越而过，抛下那处海水，继续前进。我的灵魂啊！千万不要依恋任何一种思想！将你的每个思想抛给海风吹走吧，绝不要带进天国。", source: "《人间食粮》" },
    { text: "生命是一条毯子，苦难之线和幸福之线在上面紧密交织。", source: "《人间食粮》" },
    { text: "没有痛苦，人只能有卑微的幸福。", source: "《人间食粮》" },
    { text: "我们的幸福不在于认识，而在于创造。", source: "《人间食粮》" }
  ];
  const phrases = phraseEntries.map((item) => (typeof item === "string" ? item : item.text));

  function initHome() {
    const shell = document.querySelector(".home-shell");
    if (!shell) return;

    document.body.classList.add("home-page");

    const backdrop = document.querySelector(".home-backdrop");
    const canvas = document.querySelector(".home-rain");
    const rotatingText = document.querySelector(".home-rotating-text");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const narrowScreen = window.matchMedia("(max-width: 720px)");
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frame = 0;
    let phraseIndex = -1;
    let phraseQueue = [];
    let phraseTransition = 0;
    let remaining = 0;
    let deadline = 0;
    let hovered = false;
    let paused = false;
    let modalOpen = false;
    let showAllQuotes = false;
    let phraseTimer = 0;
    let drops = [];
    let viewportWidth = window.innerWidth;
    let viewportHeight = window.innerHeight;

    function motionEnabled() {
      return !reduceMotion.matches && !narrowScreen.matches;
    }

    function setPointerTarget(event) {
      if (!motionEnabled() || !finePointer.matches) return;
      const horizontal = event.clientX / window.innerWidth - 0.5;
      const vertical = event.clientY / window.innerHeight - 0.5;
      targetX = horizontal * -52;
      targetY = vertical * -34;
    }

    function resetPointerTarget() {
      targetX = 0;
      targetY = 0;
    }

    function makeDrop(initial = false) {
      const length = 40 + Math.random() * 54;
      return {
        x: Math.random() * (viewportWidth + 120) - 60,
        y: initial ? Math.random() * viewportHeight : -length - Math.random() * 120,
        length,
        speed: 440 + Math.random() * 360,
        alpha: 0.15 + Math.random() * 0.17,
        width: 1.05 + Math.random() * 1.05
      };
    }

    function resizeRain() {
      if (!canvas) return;
      viewportWidth = window.innerWidth;
      viewportHeight = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(viewportWidth * ratio);
      canvas.height = Math.round(viewportHeight * ratio);
      canvas.style.width = `${viewportWidth}px`;
      canvas.style.height = `${viewportHeight}px`;
      const context = canvas.getContext("2d");
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = motionEnabled()
        ? Math.max(28, Math.min(64, Math.round(viewportWidth / 34)))
        : 0;
      drops = Array.from({ length: count }, () => makeDrop(true));
    }

    let lastTime = performance.now();

    function render(time) {
      const delta = Math.min((time - lastTime) / 1000, 0.04);
      lastTime = time;

      currentX += (targetX - currentX) * 0.055;
      currentY += (targetY - currentY) * 0.055;

      if (backdrop && motionEnabled()) {
        backdrop.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0) scale(1.025)`;
      }

      if (canvas && drops.length) {
        const context = canvas.getContext("2d");
        context.clearRect(0, 0, viewportWidth, viewportHeight);
        context.lineCap = "round";

        for (let index = 0; index < drops.length; index += 1) {
          const drop = drops[index];
          drop.y += drop.speed * delta;
          drop.x -= drop.speed * delta * 0.11;

          if (drop.y - drop.length > viewportHeight || drop.x < -80) {
            drops[index] = makeDrop(false);
            continue;
          }

          const gradient = context.createLinearGradient(
            drop.x,
            drop.y - drop.length,
            drop.x - drop.length * 0.11,
            drop.y
          );
          gradient.addColorStop(0, "rgba(245, 250, 249, 0)");
          gradient.addColorStop(0.4, `rgba(248, 252, 251, ${drop.alpha * 0.78})`);
          gradient.addColorStop(1, `rgba(255, 255, 255, ${drop.alpha})`);
          context.strokeStyle = gradient;
          context.lineWidth = drop.width;
          context.beginPath();
          context.moveTo(drop.x, drop.y - drop.length);
          context.lineTo(drop.x - drop.length * 0.11, drop.y);
          context.stroke();
        }
      }

      frame = window.requestAnimationFrame(render);
    }

    function restartAnimation() {
      window.cancelAnimationFrame(frame);
      if (document.hidden) return;
      lastTime = performance.now();
      frame = window.requestAnimationFrame(render);
    }

    function refillPhrases() {
      phraseQueue = phrases.map((_, i) => i);
      for (let i = phraseQueue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [phraseQueue[i], phraseQueue[j]] = [phraseQueue[j], phraseQueue[i]];
      }
      if (phraseQueue.length > 1 && phraseQueue[0] === phraseIndex) {
        [phraseQueue[0], phraseQueue[1]] = [phraseQueue[1], phraseQueue[0]];
      }
    }

    const phraseStorageKey = "eussgaler.home.phrase-progress.v1";
    const phraseSignature = JSON.stringify(phrases);

    function savePhraseProgress() {
      try {
        window.sessionStorage.setItem(phraseStorageKey, JSON.stringify({
          signature: phraseSignature, current: phraseIndex, queue: phraseQueue
        }));
      } catch (_) { /* Storage may be disabled; the in-page queue still works. */ }
    }

    function restorePhraseProgress() {
      try {
        const saved = JSON.parse(window.sessionStorage.getItem(phraseStorageKey));
        const validIndex = i => Number.isInteger(i) && i >= 0 && i < phrases.length;
        if (!saved || saved.signature !== phraseSignature || !validIndex(saved.current) ||
            !Array.isArray(saved.queue) || !saved.queue.every(validIndex) ||
            saved.queue.includes(saved.current) ||
            new Set(saved.queue).size !== saved.queue.length) return false;
        phraseIndex = saved.current;
        phraseQueue = saved.queue.slice();
        return true;
      } catch (_) { return false; }
    }

    function displayPhrase() {
      rotatingText.textContent = phrases[phraseIndex];
      rotatingText.classList.remove("is-changing");
      remaining = 2500 + Array.from(phrases[phraseIndex]).length * 70;
      savePhraseProgress();
      if (modalOpen) renderQuoteModal();
      schedulePhrase();
    }

    function stopPhraseTimer() {
      if (phraseTimer) remaining = Math.max(0, deadline - performance.now());
      window.clearTimeout(phraseTimer);
      phraseTimer = 0;
    }

    function schedulePhrase() {
      stopPhraseTimer();
      if (document.hidden || paused || hovered || modalOpen || phraseTransition || !rotatingText || phrases.length < 2) return;
      deadline = performance.now() + remaining;
      phraseTimer = window.setTimeout(() => { phraseTimer = 0; rotatePhrase(); }, remaining);
    }

    function rotatePhrase(initial = false) {
      if (!rotatingText || !phrases.length || phraseTransition) return;
      stopPhraseTimer();
      const display = () => {
        phraseTransition = 0;
        // Consume only when actually displayed, never on an interrupted fade.
        if (!phraseQueue.length) refillPhrases();
        phraseIndex = phraseQueue.shift();
        displayPhrase();
      };
      if (initial || reduceMotion.matches || modalOpen) display();
      else {
        rotatingText.classList.add("is-changing");
        phraseTransition = window.setTimeout(display, 220);
      }
    }

    // Quote modal
    const quoteModal = document.querySelector("#home-quote-modal");
    const modalEyebrow = quoteModal?.querySelector(".home-quote-modal__eyebrow");
    const modalText = quoteModal?.querySelector(".home-quote-modal__text");
    const modalSource = quoteModal?.querySelector(".home-quote-modal__source");
    const modalToggleAll = quoteModal?.querySelector("[data-quote-toggle-all]");
    const modalNextBtn = quoteModal?.querySelector("[data-quote-next]");
    const modalAllWrap = quoteModal?.querySelector(".home-quote-modal__all");
    const modalList = quoteModal?.querySelector(".home-quote-modal__list");
    const modalCloseTargets = quoteModal?.querySelectorAll?.("[data-quote-close]") || [];

    function sourceFor(index) {
      const entry = phraseEntries[index];
      const src = entry && typeof entry === "object" ? entry.source : "";
      return typeof src === "string" ? src.trim() : "";
    }

    function normalizeSortKey(value) {
      return value.replace(/^[\s《〈「『“‘"'(（【\[]+/, "").trim();
    }

    function getSortedPhraseEntries() {
      const collator = typeof Intl !== "undefined" && Intl.Collator
        ? new Intl.Collator("zh-Hans-CN", { sensitivity: "base", numeric: true })
        : null;
      const compareText = (a, b) => (collator ? collator.compare(a, b) : a.localeCompare(b));
      return phrases
        .map((quote, idx) => ({ quote, idx, src: sourceFor(idx) }))
        .sort((a, b) => {
          const hasA = Boolean(a.src);
          const hasB = Boolean(b.src);
          if (hasA !== hasB) return hasA ? -1 : 1;
          if (hasA && hasB) {
            const bySrc = compareText(normalizeSortKey(a.src), normalizeSortKey(b.src));
            if (bySrc !== 0) return bySrc;
          }
          return compareText(normalizeSortKey(a.quote), normalizeSortKey(b.quote));
        });
    }

    function renderQuoteList() {
      if (!modalList || !document.createElement) return;
      modalList.replaceChildren?.();
      const sorted = getSortedPhraseEntries();
      sorted.forEach(({ quote, idx, src }, order) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "home-quote-item" + (idx === phraseIndex ? " is-current" : "");
        item.setAttribute("role", "listitem");

        const meta = document.createElement("div");
        meta.className = "home-quote-item__meta";
        const num = document.createElement("span");
        num.textContent = "#" + String(order + 1).padStart(2, "0");
        meta.append(num);
        if (idx === phraseIndex) {
          const badge = document.createElement("span");
          badge.className = "home-quote-item__badge";
          badge.textContent = "当前";
          meta.append(badge);
        }

        const body = document.createElement("div");
        body.className = "home-quote-item__text";
        body.textContent = quote;

        item.append(meta, body);

        if (src) {
          const srcEl = document.createElement("div");
          srcEl.className = "home-quote-item__source";
          srcEl.textContent = "—— " + src;
          item.append(srcEl);
        }

        item.addEventListener("click", () => {
          phraseIndex = idx;
          phraseQueue = phraseQueue.filter((i) => i !== idx);
          displayPhrase();
          quoteModal.querySelector(".home-quote-modal__body")?.scrollTo?.({ top: 0, behavior: "smooth" });
        });
        modalList.append(item);
      });
    }

    function renderQuoteModal() {
      if (!quoteModal || phraseIndex < 0 || phraseIndex >= phrases.length) return;
      const current = phrases[phraseIndex];
      const src = sourceFor(phraseIndex);
      if (modalEyebrow) modalEyebrow.textContent = `随记 · 第 ${phraseIndex + 1} / ${phrases.length} 则`;
      if (modalText) modalText.textContent = current;
      if (modalSource) {
        if (src) {
          modalSource.textContent = "—— " + src;
          modalSource.hidden = false;
          modalSource.classList.remove("is-unknown");
        } else {
          modalSource.textContent = "";
          modalSource.hidden = true;
          modalSource.classList.remove("is-unknown");
        }
      }
      if (modalToggleAll) {
        modalToggleAll.textContent = showAllQuotes ? "收起全部随记" : `查看全部随记（${phrases.length}）`;
        modalToggleAll.setAttribute("aria-expanded", String(showAllQuotes));
      }
      if (modalAllWrap) modalAllWrap.hidden = !showAllQuotes;
      if (showAllQuotes) renderQuoteList();
    }

    function openQuoteModal() {
      if (!quoteModal) {
        paused = !paused;
        rotatingText.setAttribute("aria-pressed", String(paused));
        schedulePhrase();
        return;
      }
      modalOpen = true;
      showAllQuotes = false;
      stopPhraseTimer();
      renderQuoteModal();
      quoteModal.hidden = false;
      rotatingText.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      window.requestAnimationFrame(() => quoteModal.classList.add("is-open"));
    }

    function closeQuoteModal() {
      if (!quoteModal || !modalOpen) return;
      modalOpen = false;
      showAllQuotes = false;
      quoteModal.classList.remove("is-open");
      quoteModal.hidden = true;
      rotatingText.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      schedulePhrase();
    }

    modalToggleAll?.addEventListener("click", () => {
      showAllQuotes = !showAllQuotes;
      renderQuoteModal();
    });
    modalNextBtn?.addEventListener("click", () => rotatePhrase());
    modalCloseTargets.forEach((node) => node.addEventListener("click", closeQuoteModal));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modalOpen) closeQuoteModal();
    });

    rotatingText?.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      hovered = true;
      schedulePhrase();
    });
    rotatingText?.addEventListener("pointerleave", () => { hovered = false; schedulePhrase(); });
    rotatingText?.addEventListener("click", openQuoteModal);
    rotatingText?.addEventListener("keydown", (event) => {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        openQuoteModal();
      }
    });
    document.querySelector(".home-phrase-next")?.addEventListener("click", () => rotatePhrase());
    document.addEventListener("visibilitychange", schedulePhrase);

    function handleMotionPreference() {
      if (!motionEnabled()) {
        resetPointerTarget();
        currentX = 0;
        currentY = 0;
        if (backdrop) backdrop.style.transform = narrowScreen.matches ? "scale(1)" : "scale(1.01)";
      }
      resizeRain();
    }

    window.addEventListener("pointermove", setPointerTarget, { passive: true });
    document.documentElement.addEventListener("mouseleave", resetPointerTarget);
    window.addEventListener("resize", resizeRain, { passive: true });
    document.addEventListener("visibilitychange", restartAnimation);
    reduceMotion.addEventListener("change", handleMotionPreference);
    narrowScreen.addEventListener("change", handleMotionPreference);

    resizeRain();
    if (rotatingText && restorePhraseProgress()) displayPhrase();
    else rotatePhrase(true);
    restartAnimation();

    window.addEventListener("pageshow", (event) => {
      if (event.persisted) { rotatingText.textContent = phrases[phraseIndex]; rotatingText.classList.remove("is-changing"); schedulePhrase(); restartAnimation(); }
    });

    window.addEventListener("pagehide", () => {
      window.cancelAnimationFrame(frame);
      stopPhraseTimer();
      window.clearTimeout(phraseTransition);
      phraseTransition = 0;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initHome, { once: true });
  } else {
    initHome();
  }
})();
