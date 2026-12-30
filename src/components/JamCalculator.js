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

function cleanTrigZero(val) {
  return Math.abs(val) < 1e-12 ? 0 : val;
}

function tokenize(expr) {
  const tokens = [];
  // Normalize all display symbols to ASCII BEFORE tokenizing so 1.6E−19 works!
  const s = expr
    .replace(/\s+/g, "")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-");

  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    // Number (including scientific notation like 1.6E-19 or 3e8)
    if (/[0-9.]/.test(ch)) {
      let numStr = "";
      while (i < s.length && /[0-9.]/.test(s[i])) numStr += s[i++];
      if (i < s.length && (s[i] === "E" || s[i] === "e")) {
        const next = s[i + 1];
        if (
          next &&
          (/[0-9]/.test(next) ||
            ((next === "+" || next === "-") && /[0-9]/.test(s[i + 2] || "")))
        ) {
          numStr += "e";
          i++;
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
    if ("+-*/^()!".includes(ch)) {
      tokens.push({ type: "op", value: ch });
      i++;
      continue;
    }
    throw new Error(`Unexpected token: ${ch}`);
  }
  return tokens;
}

function insertImplicitMul(tokens) {
  const out = [];
  const CONSTS = new Set(["π", "pi", "e", "Ans"]);
  const isValEnd = (t) =>
    t &&
    (t.type === "num" ||
      (t.type === "op" && (t.value === ")" || t.value === "!")) ||
      (t.type === "id" && CONSTS.has(t.value)));
  const isValStart = (t) =>
    t &&
    (t.type === "num" ||
      (t.type === "op" && t.value === "(") ||
      t.type === "id");

  for (let i = 0; i < tokens.length; i++) {
    if (i > 0 && isValEnd(tokens[i - 1]) && isValStart(tokens[i])) {
      out.push({ type: "op", value: "*" });
    }
    out.push(tokens[i]);
  }
  return out;
}

export function evaluateExpression(expr, { isDeg, ans }) {
  const rawTokens = tokenize(expr);
  if (rawTokens.length === 0) return 0;
  const tokens = insertImplicitMul(rawTokens);
  let pos = 0;

  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const toRad = (x) => (isDeg ? (x * Math.PI) / 180 : x);
  const fromRad = (x) => (isDeg ? (x * 180) / Math.PI : x);

  const FUNCTIONS = {
    sin: (x) => cleanTrigZero(Math.sin(toRad(x))),
    cos: (x) => cleanTrigZero(Math.cos(toRad(x))),
    tan: (x) => {
      const r = toRad(x);
      if (Math.abs(Math.cos(r)) < 1e-12) return NaN;
      return cleanTrigZero(Math.tan(r));
    },
    asin: (x) => cleanTrigZero(fromRad(Math.asin(x))),
    acos: (x) => cleanTrigZero(fromRad(Math.acos(x))),
    atan: (x) => cleanTrigZero(fromRad(Math.atan(x))),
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

export function formatResult(num) {
  if (!Number.isFinite(num)) return "Error";
  if (Object.is(num, -0) || Math.abs(num) === 0) return "0";
  const abs = Math.abs(num);
  if (abs >= 1e10 || abs < 1e-6) {
    return num.toExponential(6).replace(/\.?0+e/, "E");
  }
  return Number(num.toPrecision(10)).toString();
}

const TOKEN_ENDINGS = [
  "asinh(", "acosh(", "atanh(",
  "sinh(", "cosh(", "tanh(",
  "asin(", "acos(", "atan(",
  "sqrt(", "cbrt(",
  "sin(", "cos(", "tan(",
  "log(", "exp(", "abs(", "10^(",
  "ln(", "Ans",
];

export default function JamCalculator({ isOpen, onClose }) {
  // Single source of truth for input/display
  const [expression, setExpression] = useState("");
  const [isError, setIsError] = useState(false);
  const [lastExpr, setLastExpr] = useState("");
  const [ans, setAns] = useState(0);
  const [memory, setMemory] = useState(0);
  const [isDeg, setIsDeg] = useState(true);
  const [isInv, setIsInv] = useState(false);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const [copied, setCopied] = useState(false);

  // Desktop draggable state (clamped to viewport)
  const containerRef = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const dragRef = useRef({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  // Reset drag position cleanly whenever reopened so it never starts off-screen
  useEffect(() => {
    if (isOpen) {
      setPos({ x: 0, y: 0 });
      dragRef.current.dragging = false;
    }
  }, [isOpen]);

  const handleGripPointerDown = (e) => {
    if (window.innerWidth < 640) return;
    dragRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleGripPointerMove = (e) => {
    if (!dragRef.current.dragging) return;
    const rawX = dragRef.current.origX + (e.clientX - dragRef.current.startX);
    const rawY = dragRef.current.origY + (e.clientY - dragRef.current.startY);
    const rect = containerRef.current?.getBoundingClientRect();
    const w = rect?.width || 360;
    const h = rect?.height || 520;
    // Anchored at bottom-6 right-6 (24px inset): clamp within visible window
    const minX = -(window.innerWidth - w - 36);
    const maxX = 12;
    const minY = -(window.innerHeight - h - 36);
    const maxY = 12;
    setPos({
      x: Math.min(maxX, Math.max(minX, rawX)),
      y: Math.min(maxY, Math.max(minY, rawY)),
    });
  };

  const handleGripPointerUp = (e) => {
    dragRef.current.dragging = false;
    if (e?.currentTarget?.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const display = isError ? "Error" : expression || "0";

  const append = useCallback(
    (token, isOperator = false) => {
      if (isError) {
        setIsError(false);
        setJustEvaluated(false);
        setExpression(isOperator ? `0${token}` : token);
        return;
      }
      if (justEvaluated) {
        setJustEvaluated(false);
        if (isOperator) {
          setExpression((expression || "0") + token);
        } else {
          setExpression(token);
        }
        return;
      }
      setExpression((prev) => prev + token);
    },
    [isError, justEvaluated, expression]
  );

  const handleClear = useCallback(() => {
    setExpression("");
    setIsError(false);
    setLastExpr("");
    setJustEvaluated(false);
  }, []);

  const handleBackspace = useCallback(() => {
    if (isError || justEvaluated) {
      handleClear();
      return;
    }
    setExpression((prev) => {
      if (!prev) return "";
      for (const ending of TOKEN_ENDINGS) {
        if (prev.endsWith(ending)) {
          return prev.slice(0, -ending.length);
        }
      }
      return prev.slice(0, -1);
    });
  }, [isError, justEvaluated, handleClear]);

  const handleEvaluate = useCallback(() => {
    if (isError) return;
    const target = expression || "0";
    try {
      const opens = (target.match(/\(/g) || []).length;
      const closes = (target.match(/\)/g) || []).length;
      const balanced = opens > closes ? target + ")".repeat(opens - closes) : target;

      const val = evaluateExpression(balanced, { isDeg, ans });
      const formatted = formatResult(val);
      setLastExpr(`${balanced} =`);
      if (formatted === "Error") {
        setIsError(true);
        setExpression("");
      } else {
        setIsError(false);
        setExpression(formatted);
        setAns(val);
      }
      setJustEvaluated(true);
    } catch {
      setLastExpr(target);
      setIsError(true);
      setExpression("");
      setJustEvaluated(true);
    }
  }, [isError, expression, isDeg, ans]);

  const applyFn = (fnName) => {
    if (justEvaluated && !isError && expression) {
      try {
        const expr = `${fnName}(${expression})`;
        const val = evaluateExpression(expr, { isDeg, ans });
        const formatted = formatResult(val);
        setLastExpr(`${expr} =`);
        if (formatted === "Error") {
          setIsError(true);
          setExpression("");
        } else {
          setExpression(formatted);
          setAns(val);
        }
        setJustEvaluated(true);
        return;
      } catch {
        // Fallback to inserting function call
      }
    }
    append(`${fnName}(`, false);
  };

  const applyUnaryOp = (op) => {
    if (isError) return;
    const current = expression || "0";

    // When mid-expression, postfix ops append cleanly instead of squaring the whole expression
    if (!justEvaluated && expression) {
      if (op === "sq") {
        setExpression((prev) => `${prev}^2`);
        return;
      }
      if (op === "cube") {
        setExpression((prev) => `${prev}^3`);
        return;
      }
      if (op === "fact") {
        setExpression((prev) => `${prev}!`);
        return;
      }
      if (op === "inv") {
        setExpression((prev) => `${prev}^(-1)`);
        return;
      }
    }

    // Immediate evaluation when justEvaluated or for neg / 10^x / e^x
    try {
      let expr = "";
      if (op === "sq") expr = `(${current})^2`;
      else if (op === "cube") expr = `(${current})^3`;
      else if (op === "inv") expr = `1/(${current})`;
      else if (op === "neg") {
        if (!justEvaluated && expression) {
          // Toggle sign of plain number or wrap expression
          if (/^-?\d*\.?\d*(E[+-]?\d+)?$/.test(expression)) {
            setExpression(expression.startsWith("-") ? expression.slice(1) : `-${expression}`);
            return;
          }
          setExpression(`-(${expression})`);
          return;
        }
        expr = `-(${current})`;
      } else if (op === "fact") expr = `(${current})!`;
      else if (op === "tenx") expr = `10^(${current})`;
      else if (op === "expx") expr = `exp(${current})`;

      const val = evaluateExpression(expr, { isDeg, ans });
      const formatted = formatResult(val);
      setLastExpr(`${expr} =`);
      if (formatted === "Error") {
        setIsError(true);
        setExpression("");
      } else {
        setExpression(formatted);
        setAns(val);
      }
      setJustEvaluated(true);
    } catch {
      setIsError(true);
      setExpression("");
      setJustEvaluated(true);
    }
  };

  const handleExpButton = () => {
    if (isError) {
      setIsError(false);
      setJustEvaluated(false);
      setExpression("1E");
      return;
    }
    if (justEvaluated) {
      setJustEvaluated(false);
      setExpression(`${expression || "1"}E`);
      return;
    }
    // If empty or after an operator, start with 1E; otherwise append E to current number
    if (!expression || /[+\-×÷^(−]$/.test(expression)) {
      setExpression((prev) => `${prev}1E`);
    } else {
      setExpression((prev) => `${prev}E`);
    }
  };

  const getCurrentNumeric = () => {
    if (isError) return 0;
    try {
      const val = evaluateExpression(expression || "0", { isDeg, ans });
      return Number.isFinite(val) ? val : 0;
    } catch {
      return 0;
    }
  };

  const handleCopy = () => {
    if (isError) return;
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
        const sym = e.key === "*" ? "×" : e.key === "/" ? "÷" : e.key === "-" ? "−" : e.key;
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
      ref={containerRef}
      className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-6 sm:right-6 z-[200] sm:w-[360px] max-h-[calc(100dvh-1.5rem)] overflow-y-auto sm:max-h-none sm:overflow-hidden bg-zinc-950/95 backdrop-blur-2xl border border-white/15 rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.8)] text-white"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
    >
      {/* Header: ONLY the left grip area drags; right controls are 100% isolated from drag handlers */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/10 bg-white/[0.03] select-none gap-2">
        <div
          onPointerDown={handleGripPointerDown}
          onPointerMove={handleGripPointerMove}
          onPointerUp={handleGripPointerUp}
          onPointerCancel={handleGripPointerUp}
          className="flex-1 flex items-center gap-2 py-1 pl-1 sm:cursor-grab sm:active:cursor-grabbing touch-none min-w-0"
          title="Drag to move"
        >
          <span className="text-zinc-600 text-xs hidden sm:inline">⋮⋮</span>
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-300 truncate">
            JAM Scientific
          </span>
          {memory !== 0 && (
            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[9px] font-bold shrink-0">
              M
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* DEG / RAD toggle */}
          <div className="flex items-center rounded-md bg-white/[0.06] border border-white/10 p-0.5 text-[10px]">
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
            className="w-7 h-7 rounded-lg hover:bg-white/15 active:scale-95 text-zinc-300 hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Display */}
      <div className="px-4 py-3 bg-black/50 border-b border-white/10">
        <div className="flex items-center justify-between gap-2 min-h-[18px]">
          <div className="text-[11px] text-zinc-500 font-mono truncate flex-1">
            {lastExpr || (isDeg ? "Degrees" : "Radians")}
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
        {/* Memory + 2nd Row */}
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
          <button type="button" onClick={() => applyFn(isInv ? "asin" : "sin")} className={sciBtn}>
            {isInv ? "sin⁻¹" : "sin"}
          </button>
          <button type="button" onClick={() => applyFn(isInv ? "acos" : "cos")} className={sciBtn}>
            {isInv ? "cos⁻¹" : "cos"}
          </button>
          <button type="button" onClick={() => applyFn(isInv ? "atan" : "tan")} className={sciBtn}>
            {isInv ? "tan⁻¹" : "tan"}
          </button>
          <button type="button" onClick={() => applyFn("ln")} className={sciBtn}>
            ln
          </button>
          <button type="button" onClick={() => applyFn("log")} className={sciBtn}>
            log₁₀
          </button>

          <button type="button" onClick={() => applyFn(isInv ? "asinh" : "sinh")} className={sciBtn}>
            {isInv ? "sinh⁻¹" : "sinh"}
          </button>
          <button type="button" onClick={() => applyFn(isInv ? "acosh" : "cosh")} className={sciBtn}>
            {isInv ? "cosh⁻¹" : "cosh"}
          </button>
          <button type="button" onClick={() => applyFn(isInv ? "atanh" : "tanh")} className={sciBtn}>
            {isInv ? "tanh⁻¹" : "tanh"}
          </button>
          <button
            type="button"
            onClick={() => (justEvaluated ? applyUnaryOp("expx") : append("exp(", false))}
            className={sciBtn}
          >
            eˣ
          </button>
          <button
            type="button"
            onClick={() => (justEvaluated ? applyUnaryOp("tenx") : append("10^(", false))}
            className={sciBtn}
          >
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
          <button type="button" onClick={() => applyFn("sqrt")} className={sciBtn}>
            √x
          </button>
          <button type="button" onClick={() => applyFn("cbrt")} className={sciBtn}>
            ∛x
          </button>

          <button type="button" onClick={() => applyUnaryOp("inv")} className={sciBtn}>
            1/x
          </button>
          <button type="button" onClick={() => applyUnaryOp("fact")} className={sciBtn}>
            n!
          </button>
          <button type="button" onClick={() => applyFn("abs")} className={sciBtn}>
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
          <button
            type="button"
            onClick={handleExpButton}
            className={`${sciBtn} !h-10`}
            title="Scientific notation ×10^ (e.g. 1.6E−19)"
          >
            EXP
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

        {/* Bottom Utility Row: e, ±, Ans */}
        <div className="grid grid-cols-3 gap-1.5 pt-0.5">
          <button type="button" onClick={() => append("e", false)} className={`${sciBtn} !h-8 text-[11px] italic font-serif`}>
            e
          </button>
          <button type="button" onClick={() => applyUnaryOp("neg")} className={`${sciBtn} !h-8 text-[11px]`}>
            ±
          </button>
          <button type="button" onClick={() => append("Ans", false)} className={`${sciBtn} !h-8 text-[11px] font-mono truncate px-1`}>
            Ans ({formatResult(ans)})
          </button>
        </div>
      </div>
    </div>
  );
}
