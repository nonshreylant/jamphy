"use client";

import { useState, useRef, useEffect, useCallback } from "react";

// Safe recursive-descent mathematical expression evaluator (no eval / Function)
function factorial(n) {
  if (!Number.isFinite(n) || n < 0 || !Number.isInteger(n)) return NaN;
  if (n > 170) return Infinity;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function tokenize(expr) {
  const tokens = [];
  let i = 0;
  const s = expr.replace(/\s+/g, "");
  while (i < s.length) {
    const ch = s[i];
    // Number (including scientific notation like 1.6e-19 or 3E8)
    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      while (i < s.length && /[0-9.]/.test(s[i])) numStr += s[i++];
      if (i < s.length && (s[i] === "e" || s[i] === "E")) {
        const next = s[i + 1];
        if (next && (/[0-9]/.test(next) || ((next === "+" || next === "-") && /[0-9]/.test(s[i + 2] || "")))) {
          numStr += s[i++];
          if (s[i] === "+" || s[i] === "-") numStr += s[i++];
          while (i < s.length && /[0-9]/.test(s[i])) numStr += s[i++];
        }
      }
      const val = Number(numStr);
      if (Number.isNaN(val)) throw new Error("Invalid number");
      tokens.push({ type: "num", value: val });
      continue;
    }
    // Identifiers (functions & constants)
    if (/[a-zA-Zπ]/.test(ch)) {
      let id = "";
      while (i < s.length && /[a-zA-Z0-9π]/.test(s[i])) id += s[i++];
      tokens.push({ type: "id", value: id });
      continue;
    }
    // Operators & punctuation
    if ("+-*/^()!×÷−".includes(ch)) {
      const normalized = ch === "×" ? "*" : ch === "÷" ? "/" : ch === "−" ? "-" : ch;
      tokens.push({ type: "op", value: normalized });
      i++;
      continue;
    }
    throw new Error(`Unexpected token: ${ch}`);
  }
  return tokens;
}

function insertImplicitMul(tokens) {
  const out = [];
  const isValEnd = (t) =>
    t && (t.type === "num" || (t.type === "op" && (t.value === ")" || t.value === "!")) || (t.type === "id" && ["π", "pi", "e", "Ans"].includes(t.value)));
  const isValStart = (t) =>
    t && (t.type === "num" || (t.type === "op" && t.value === "(") || t.type === "id");

  for (let i = 0; i < tokens.length; i++) {
    if (i > 0 && isValEnd(tokens[i - 1]) && isValStart(tokens[i])) {
      out.push({ type: "op", value: "*" });
    }
    out.push(tokens[i]);
  }
  return out;
}

function evaluateExpression(expr, { isDeg, ans }) {
  const rawTokens = tokenize(expr);
  if (rawTokens.length === 0) return 0;
  const tokens = insertImplicitMul(rawTokens);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const toRad = (x) => (isDeg ? (x * Math.PI) / 180 : x);
  const fromRad = (x) => (isDeg ? (x * 180) / Math.PI : x);

  const FUNCTIONS = {
    sin: (x) => Math.sin(toRad(x)),
    cos: (x) => Math.cos(toRad(x)),
    tan: (x) => Math.tan(toRad(x)),
    asin: (x) => fromRad(Math.asin(x)),
    acos: (x) => fromRad(Math.acos(x)),
    atan: (x) => fromRad(Math.atan(x)),
    sinh: (x) => Math.sinh(x),
    cosh: (x) => Math.cosh(x),
    tanh: (x) => Math.tanh(x),
    asinh: (x) => Math.asinh(x),
    acosh: (x) => Math.acosh(x),
    atanh: (x) => Math.atanh(x),
    ln: (x) => Math.log(x),
    log: (x) => Math.log10(x),
    sqrt: (x) => Math.sqrt(x),
    cbrt: (x) => Math.cbrt(x),
    abs: (x) => Math.abs(x),
    exp: (x) => Math.exp(x),
  };

  function parseAddSub() {
    let left = parseMulDiv();
    while (peek()?.type === "op" && (peek().value === "+" || peek().value === "-")) {
      const op = consume().value;
      const right = parseMulDiv();
      left = op === "+" ? left + right : left - right;
    }
    return left;
  }

  function parseMulDiv() {
    let left = parseUnary();
    while (peek()?.type === "op" && (peek().value === "*" || peek().value === "/")) {
      const op = consume().value;
      const right = parseUnary();
      left = op === "*" ? left * right : left / right;
    }
    return left;
  }

  function parseUnary() {
    if (peek()?.type === "op" && (peek().value === "+" || peek().value === "-")) {
      const op = consume().value;
      const val = parseUnary();
      return op === "-" ? -val : val;
    }
    return parsePower();
  }

  function parsePower() {
    const base = parsePostfix();
    if (peek()?.type === "op" && peek().value === "^") {
      consume();
      const exponent = parseUnary();
      return Math.pow(base, exponent);
    }
    return base;
  }

  function parsePostfix() {
    let val = parsePrimary();
    while (peek()?.type === "op" && peek().value === "!") {
      consume();
      val = factorial(val);
    }
    return val;
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) throw new Error("Unexpected end of expression");

    if (tok.type === "num") {
      consume();
      return tok.value;
    }

    if (tok.type === "id") {
      consume();
      if (tok.value === "π" || tok.value === "pi") return Math.PI;
      if (tok.value === "e") return Math.E;
      if (tok.value === "Ans") return ans;
      const fn = FUNCTIONS[tok.value];
      if (!fn) throw new Error(`Unknown function: ${tok.value}`);
      if (peek()?.type === "op" && peek().value === "(") {
        consume();
        const arg = parseAddSub();
        if (peek()?.type === "op" && peek().value === ")") consume();
        return fn(arg);
      }
      // Allow shorthand like sin 30
      return fn(parseUnary());
    }

    if (tok.type === "op" && tok.value === "(") {
      consume();
      const val = parseAddSub();
      if (peek()?.type === "op" && peek().value === ")") consume();
      return val;
    }

    throw new Error("Syntax error");
  }

  const result = parseAddSub();
  if (pos < tokens.length) throw new Error("Unexpected trailing input");
  return result;
}

function formatResult(num) {
  if (!Number.isFinite(num)) return Number.isNaN(num) ? "Error" : num > 0 ? "∞" : "-∞";
  if (Object.is(num, -0)) return "0";
  const abs = Math.abs(num);
  if (abs !== 0 && (abs >= 1e10 || abs < 1e-6)) {
    return num.toExponential(6).replace(/\.?0+e/, "e");
  }
  return Number(num.toPrecision(10)).toString();
}

export default function JamCalculator({ isOpen, onClose }) {
  const [expression, setExpression] = useState("");
  const [display, setDisplay] = useState("0");
  const [lastExpr, setLastExpr] = useState("");
  const [ans, setAns] = useState(0);
  const [memory, setMemory] = useState(0);
  const [isDeg, setIsDeg] = useState(true);
  const [isInv, setIsInv] = useState(false);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [copied, setCopied] = useState(false);

  // Desktop draggable state
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  const handlePointerDown = (e) => {
    if (window.innerWidth < 640) return; // Don't drag on mobile
    if (e.target?.closest?.("button")) return; // Let DEG/RAD/Close buttons receive clicks normally
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current.dragging) return;
    setPos({
      x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
      y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
  };

  const append = useCallback(
    (token, isOperator = false) => {
      setExpression((prev) => {
        if (justEvaluated) {
          setJustEvaluated(false);
          if (isOperator) {
            return (display === "Error" ? "0" : display) + token;
          }
          return token;
        }
        return prev + token;
      });
      setDisplay((prev) => {
        if (justEvaluated) {
          return isOperator ? (prev === "Error" ? "0" : prev) + token : token;
        }
        return expression === "" ? token : expression + token;
      });
    },
    [justEvaluated, display, expression]
  );

  const handleClear = useCallback(() => {
    setExpression("");
    setDisplay("0");
    setLastExpr("");
    setJustEvaluated(false);
  }, []);

  const handleBackspace = useCallback(() => {
    if (justEvaluated) {
      handleClear();
      return;
    }
    setExpression((prev) => {
      const next = prev.slice(0, -1);
      setDisplay(next || "0");
      return next;
    });
  }, [justEvaluated, handleClear]);

  const handleEvaluate = useCallback(() => {
    const target = expression || display;
    if (!target || target === "Error") return;
    try {
      // Auto-close unmatched open parentheses
      const opens = (target.match(/\(/g) || []).length;
      const closes = (target.match(/\)/g) || []).length;
      const balanced = opens > closes ? target + ")".repeat(opens - closes) : target;

      const val = evaluateExpression(balanced, { isDeg, ans });
      const formatted = formatResult(val);
      setLastExpr(`${balanced} =`);
      setDisplay(formatted);
      setExpression(formatted === "Error" ? "" : formatted);
      if (Number.isFinite(val)) setAns(val);
      setJustEvaluated(true);
    } catch {
      setLastExpr(target);
      setDisplay("Error");
      setExpression("");
      setJustEvaluated(true);
    }
  }, [expression, display, isDeg, ans]);

  const applyInstantFn = (fnName) => {
    // If just evaluated or expression is a plain number, wrap it; otherwise insert fn(
    const current = expression || (display !== "0" && display !== "Error" ? display : "");
    if (justEvaluated && current && current !== "Error") {
      try {
        const expr = `${fnName}(${current})`;
        const val = evaluateExpression(expr, { isDeg, ans });
        const formatted = formatResult(val);
        setLastExpr(`${expr} =`);
        setDisplay(formatted);
        setExpression(formatted === "Error" ? "" : formatted);
        if (Number.isFinite(val)) setAns(val);
        setJustEvaluated(true);
        return;
      } catch {
        // Fallback to inserting
      }
    }
    append(`${fnName}(`, false);
  };

  const applyUnaryOp = (op) => {
    const current = expression || display;
    if (!current || current === "Error") return;
    try {
      let expr = "";
      if (op === "sq") expr = `(${current})^2`;
      else if (op === "cube") expr = `(${current})^3`;
      else if (op === "inv") expr = `1/(${current})`;
      else if (op === "neg") expr = `-(${current})`;
      else if (op === "fact") expr = `(${current})!`;
      else if (op === "tenx") expr = `10^(${current})`;
      else if (op === "expx") expr = `exp(${current})`;
      const val = evaluateExpression(expr, { isDeg, ans });
      const formatted = formatResult(val);
      setLastExpr(`${expr} =`);
      setDisplay(formatted);
      setExpression(formatted === "Error" ? "" : formatted);
      if (Number.isFinite(val)) setAns(val);
      setJustEvaluated(true);
    } catch {
      setDisplay("Error");
      setExpression("");
      setJustEvaluated(true);
    }
  };

  const getCurrentNumeric = () => {
    try {
      const val = evaluateExpression(expression || display, { isDeg, ans });
      return Number.isFinite(val) ? val : 0;
    } catch {
      return 0;
    }
  };

  const handleCopy = () => {
    if (!display || display === "Error") return;
    navigator.clipboard?.writeText(display);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // Keyboard shortcuts while calculator is open (only if user isn't typing in an input)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (/^[0-9.]$/.test(e.key)) {
        e.preventDefault();
        append(e.key, false);
      } else if (["+", "-", "*", "/", "^"].includes(e.key)) {
        e.preventDefault();
        const sym = e.key === "*" ? "×" : e.key === "/" ? "÷" : e.key;
        append(sym, true);
      } else if (e.key === "(" || e.key === ")") {
        e.preventDefault();
        append(e.key, false);
      } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        handleEvaluate();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, append, handleEvaluate, handleBackspace, onClose]);

  if (!isOpen) return null;

  const sciBtn =
    "h-9 rounded-lg bg-white/[0.04] hover:bg-white/[0.10] active:scale-95 border border-white/[0.07] text-[11px] font-light text-zinc-200 transition flex items-center justify-center select-none cursor-pointer";
  const numBtn =
    "h-10 rounded-lg bg-white/[0.08] hover:bg-white/[0.15] active:scale-95 border border-white/[0.10] text-sm font-normal text-white transition flex items-center justify-center select-none cursor-pointer";
  const opBtn =
    "h-10 rounded-lg bg-white/[0.12] hover:bg-white/[0.20] active:scale-95 border border-white/[0.14] text-sm font-medium text-white transition flex items-center justify-center select-none cursor-pointer";

  return (
    <div
      className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-6 sm:right-6 z-[140] sm:w-[360px] bg-zinc-950/95 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.75)] text-white overflow-hidden"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
    >
      {/* Draggable Header */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 bg-white/[0.03] sm:cursor-grab sm:active:cursor-grabbing select-none"
      >
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-300">
            JAM Scientific
          </span>
          {memory !== 0 && (
            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[9px] font-bold">
              M
            </span>
          )}
        </div>

        <div
          className="flex items-center gap-1.5"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {/* DEG / RAD toggle */}
          <div className="flex items-center rounded-md bg-white/[0.05] border border-white/10 p-0.5 text-[10px]">
            <button
              type="button"
              onClick={() => setIsDeg(true)}
              className={`px-2 py-0.5 rounded transition cursor-pointer ${
                isDeg ? "bg-white text-black font-semibold" : "text-zinc-400 hover:text-white"
              }`}
            >
              DEG
            </button>
            <button
              type="button"
              onClick={() => setIsDeg(false)}
              className={`px-2 py-0.5 rounded transition cursor-pointer ${
                !isDeg ? "bg-white text-black font-semibold" : "text-zinc-400 hover:text-white"
              }`}
            >
              RAD
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close calculator"
            className="w-7 h-7 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Display */}
      <div className="px-4 py-3 bg-black/50 border-b border-white/10">
        <div className="flex items-center justify-between gap-2 min-h-[18px]">
          <div className="text-[11px] text-zinc-500 font-mono truncate flex-1">
            {lastExpr || "\u00A0"}
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="text-[10px] uppercase tracking-wider text-zinc-500 hover:text-white transition shrink-0 cursor-pointer"
          >
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        <div className="text-right font-mono text-2xl sm:text-[26px] font-light tracking-tight text-white overflow-x-auto whitespace-nowrap scrollbar-hide mt-1">
          {display}
        </div>
      </div>

      {/* Keypad */}
      <div className="p-3 space-y-1.5">
        {/* Memory + INV Row */}
        <div className="grid grid-cols-5 gap-1.5">
          <button
            type="button"
            onClick={() => setIsInv((v) => !v)}
            className={`h-8 rounded-lg border text-[10px] uppercase tracking-wider font-medium transition cursor-pointer ${
              isInv
                ? "bg-white text-black border-white"
                : "bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:bg-white/10"
            }`}
          >
            2nd
          </button>
          <button type="button" onClick={() => setMemory(0)} className={`${sciBtn} !h-8 text-zinc-400`}>
            MC
          </button>
          <button
            type="button"
            onClick={() => append(formatResult(memory), false)}
            className={`${sciBtn} !h-8 text-zinc-400`}
          >
            MR
          </button>
          <button
            type="button"
            onClick={() => setMemory((m) => m + getCurrentNumeric())}
            className={`${sciBtn} !h-8 text-zinc-400`}
          >
            M+
          </button>
          <button
            type="button"
            onClick={() => setMemory((m) => m - getCurrentNumeric())}
            className={`${sciBtn} !h-8 text-zinc-400`}
          >
            M−
          </button>
        </div>

        {/* Scientific Functions Rows */}
        <div className="grid grid-cols-5 gap-1.5">
          <button type="button" onClick={() => applyInstantFn(isInv ? "asin" : "sin")} className={sciBtn}>
            {isInv ? "sin⁻¹" : "sin"}
          </button>
          <button type="button" onClick={() => applyInstantFn(isInv ? "acos" : "cos")} className={sciBtn}>
            {isInv ? "cos⁻¹" : "cos"}
          </button>
          <button type="button" onClick={() => applyInstantFn(isInv ? "atan" : "tan")} className={sciBtn}>
            {isInv ? "tan⁻¹" : "tan"}
          </button>
          <button type="button" onClick={() => applyInstantFn("ln")} className={sciBtn}>
            ln
          </button>
          <button type="button" onClick={() => applyInstantFn("log")} className={sciBtn}>
            log₁₀
          </button>

          <button type="button" onClick={() => applyInstantFn(isInv ? "asinh" : "sinh")} className={sciBtn}>
            {isInv ? "sinh⁻¹" : "sinh"}
          </button>
          <button type="button" onClick={() => applyInstantFn(isInv ? "acosh" : "cosh")} className={sciBtn}>
            {isInv ? "cosh⁻¹" : "cosh"}
          </button>
          <button type="button" onClick={() => applyInstantFn(isInv ? "atanh" : "tanh")} className={sciBtn}>
            {isInv ? "tanh⁻¹" : "tanh"}
          </button>
          <button type="button" onClick={() => (justEvaluated ? applyUnaryOp("expx") : append("exp(", false))} className={sciBtn}>
            eˣ
          </button>
          <button type="button" onClick={() => (justEvaluated ? applyUnaryOp("tenx") : append("10^(", false))} className={sciBtn}>
            10ˣ
          </button>

          <button type="button" onClick={() => applyUnaryOp("sq")} className={sciBtn}>
            x²
          </button>
          <button type="button" onClick={() => applyUnaryOp("cube")} className={sciBtn}>
            x³
          </button>
          <button type="button" onClick={() => append("^", true)} className={sciBtn}>
            xʸ
          </button>
          <button type="button" onClick={() => applyInstantFn("sqrt")} className={sciBtn}>
            √x
          </button>
          <button type="button" onClick={() => applyInstantFn("cbrt")} className={sciBtn}>
            ∛x
          </button>

          <button type="button" onClick={() => applyUnaryOp("inv")} className={sciBtn}>
            1/x
          </button>
          <button type="button" onClick={() => (justEvaluated ? applyUnaryOp("fact") : append("!", true))} className={sciBtn}>
            n!
          </button>
          <button type="button" onClick={() => applyInstantFn("abs")} className={sciBtn}>
            |x|
          </button>
          <button type="button" onClick={() => append("(", false)} className={sciBtn}>
            (
          </button>
          <button type="button" onClick={() => append(")", false)} className={sciBtn}>
            )
          </button>
        </div>

        {/* Main Numeric & Operator Grid */}
        <div className="grid grid-cols-5 gap-1.5 pt-1">
          <button type="button" onClick={() => append("7")} className={numBtn}>7</button>
          <button type="button" onClick={() => append("8")} className={numBtn}>8</button>
          <button type="button" onClick={() => append("9")} className={numBtn}>9</button>
          <button type="button" onClick={handleBackspace} className={`${opBtn} text-xs text-zinc-300`} title="Backspace">
            ⌫
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="h-10 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/25 text-xs font-medium text-rose-300 transition flex items-center justify-center cursor-pointer"
          >
            AC
          </button>

          <button type="button" onClick={() => append("4")} className={numBtn}>4</button>
          <button type="button" onClick={() => append("5")} className={numBtn}>5</button>
          <button type="button" onClick={() => append("6")} className={numBtn}>6</button>
          <button type="button" onClick={() => append("×", true)} className={opBtn}>×</button>
          <button type="button" onClick={() => append("÷", true)} className={opBtn}>÷</button>

          <button type="button" onClick={() => append("1")} className={numBtn}>1</button>
          <button type="button" onClick={() => append("2")} className={numBtn}>2</button>
          <button type="button" onClick={() => append("3")} className={numBtn}>3</button>
          <button type="button" onClick={() => append("+", true)} className={opBtn}>+</button>
          <button type="button" onClick={() => append("−", true)} className={opBtn}>−</button>

          <button type="button" onClick={() => append("0")} className={numBtn}>0</button>
          <button type="button" onClick={() => append(".")} className={numBtn}>.</button>
          <button type="button" onClick={() => append("e", false)} className={`${sciBtn} !h-10`} title="Euler's number or scientific exponent (e.g. 1.6e-19)">
            EXP / e
          </button>
          <button type="button" onClick={() => append("π", false)} className={`${sciBtn} !h-10`}>
            π
          </button>
          <button
            type="button"
            onClick={handleEvaluate}
            className="h-10 rounded-lg bg-white hover:bg-zinc-200 active:scale-95 text-black text-base font-semibold transition flex items-center justify-center cursor-pointer"
          >
            =
          </button>
        </div>

        {/* Quick bottom row: ± and Ans */}
        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
          <button type="button" onClick={() => applyUnaryOp("neg")} className={`${sciBtn} !h-8 text-[11px]`}>
            ± Negate
          </button>
          <button type="button" onClick={() => append("Ans", false)} className={`${sciBtn} !h-8 text-[11px] font-mono`}>
            Ans ({formatResult(ans)})
          </button>
        </div>
      </div>
    </div>
  );
}
