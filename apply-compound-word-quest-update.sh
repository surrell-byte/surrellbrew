#!/usr/bin/env bash
set -euo pipefail

# apply-compound-word-quest-update.sh
# Overwrites (or creates) the Compound Word Quest game file with the updated version:
#  - Renamed to "Compound Word Quest"
#  - Bigger, higher-visibility UI on every screen (welcome, user info, game, level-up, victory)
#  - Emoji + context icon (✅/❌) shown with every question
#  - 4 difficulty levels x 7 questions, with a level-up transition screen
#  - Full, alphabetized, type-to-search country picker (249 countries/territories)
#
# Usage:
#   ./apply-compound-word-quest-update.sh [target-path]
#
# If target-path is omitted, it writes ./compound-word-quest.html in the current directory.
# A timestamped backup of any existing file at that path is made first.

TARGET="${1:-./compound-word-quest.html}"

if [ -f "$TARGET" ]; then
  BACKUP="${TARGET}.bak.$(date +%Y%m%d%H%M%S)"
  cp "$TARGET" "$BACKUP"
  echo "Existing file backed up to: $BACKUP"
fi

mkdir -p "$(dirname "$TARGET")"

cat > "$TARGET" << 'COMPOUND_WORD_QUEST_HTML_EOF'
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Compound Word Quest — Master Can, Could, Can't &amp; Couldn't</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">

<style>
    :root {
        /* ---- COLOR SYSTEM — "Field Academy" palette ---- */
        --ink: #10142a;
        --ink-2: #171c3a;
        --ink-3: #212752;
        --paper: #fffcf4;
        --paper-soft: #fff6e2;
        --gold: #d9a94e;
        --gold-deep: #b9852e;
        --gold-light: #f0cf8e;
        --teal: #2bc4a6;
        --teal-deep: #1f9d84;
        --indigo: #6d7bf2;
        --indigo-deep: #4e5cd6;
        --coral: #ef6a5f;
        --coral-deep: #d8493d;
        --amber: #f0a53c;
        --amber-deep: #d6871c;
        --text: #1c2036;
        --text-soft: #666c8c;
        --text-invert: #f4efdf;
        --text-invert-soft: #a9adcb;
        --line: #e7ddc4;
        --shadow-sm: 0 1px 2px rgba(16, 20, 42, 0.08);
        --shadow-md: 0 8px 24px rgba(16, 20, 42, 0.10);
        --shadow-lg: 0 20px 50px rgba(16, 20, 42, 0.16), 0 4px 14px rgba(16, 20, 42, 0.08);
        --shadow-gold: 0 10px 26px rgba(217, 169, 78, 0.35);
        --radius-sm: 8px;
        --radius: 16px;
        --radius-lg: 22px;
        --ease: 0.35s cubic-bezier(0.4, 0, 0.2, 1);
        --ease-bounce: 0.55s cubic-bezier(0.175, 0.885, 0.32, 1.275);
        --font-display: 'Fraunces', Georgia, serif;
        --font-body: 'Inter', system-ui, -apple-system, sans-serif;
        --font-mono: 'JetBrains Mono', ui-monospace, monospace;
    }

    * { margin: 0; padding: 0; box-sizing: border-box; }

    html, body { height: 100%; }

    body {
        min-height: 100vh;
        background:
            radial-gradient(900px 600px at 12% -8%, rgba(217, 169, 78, 0.16), transparent 60%),
            radial-gradient(700px 700px at 108% 18%, rgba(43, 196, 166, 0.14), transparent 55%),
            radial-gradient(1000px 800px at 50% 118%, rgba(109, 123, 242, 0.12), transparent 55%),
            var(--ink);
        font-family: var(--font-body);
        color: var(--text);
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 28px 16px;
        position: relative;
        -webkit-tap-highlight-color: transparent;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
    }

    /* faint dotted texture, like a field-guide page */
    body::before {
        content: '';
        position: fixed;
        inset: 0;
        background-image: radial-gradient(rgba(244, 239, 223, 0.05) 1px, transparent 1px);
        background-size: 22px 22px;
        pointer-events: none;
        z-index: 0;
    }

    a { color: inherit; }

    /* ================= SHELL / DESKTOP LAYOUT ================= */
    .shell {
        position: relative;
        z-index: 1;
        width: 100%;
        max-width: 560px;
        display: grid;
        grid-template-columns: 1fr;
        gap: 22px;
        align-items: start;
    }

    @media (min-width: 1040px) {
        .shell {
            max-width: 1280px;
            grid-template-columns: 380px minmax(0, 800px);
            gap: 40px;
        }
        .card { padding: 56px 64px; }
        .card h1 { font-size: 54px; }
        .card h2 { font-size: 36px; }
        .subtitle { font-size: 19px; max-width: 48ch; }
        .emoji-display { font-size: 104px; }
        .sentence-box { font-size: 34px; padding: 24px 32px; }
        .btn { font-size: 19px; }
        .btn-primary { font-size: 21px; padding: 20px 44px; }
    }

    @media (min-width: 1440px) {
        .shell {
            max-width: 1440px;
            grid-template-columns: 400px minmax(0, 880px);
            gap: 44px;
        }
        .card { padding: 64px 76px; }
        .card h1 { font-size: 60px; }
        .emoji-display { font-size: 116px; }
    }

    /* ---- DESKTOP RAIL (hidden on mobile) ---- */
    .rail {
        display: none;
    }

    @media (min-width: 1040px) {
        .rail {
            display: flex;
            flex-direction: column;
            gap: 16px;
            position: sticky;
            top: 28px;
        }

        .rail-card {
            background: var(--ink-2);
            border: 1px solid rgba(244, 239, 223, 0.08);
            border-radius: var(--radius-lg);
            padding: 22px;
            color: var(--text-invert);
            box-shadow: var(--shadow-lg);
        }

        .rail-brand {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .rail-brand .mark {
            width: 52px;
            height: 52px;
            border-radius: 14px;
            background: linear-gradient(155deg, var(--gold-light), var(--gold-deep));
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 26px;
            box-shadow: var(--shadow-gold);
            flex-shrink: 0;
        }
        .rail-brand .name {
            font-family: var(--font-display);
            font-weight: 700;
            font-size: 22px;
            letter-spacing: 0.2px;
            line-height: 1.15;
        }
        .rail-brand .tag {
            font-size: 11px;
            letter-spacing: 1.4px;
            text-transform: uppercase;
            color: var(--gold-light);
            font-weight: 600;
            margin-top: 2px;
        }

        .rail-section-title {
            font-size: 11px;
            letter-spacing: 1.4px;
            text-transform: uppercase;
            font-weight: 700;
            color: var(--text-invert-soft);
            margin-bottom: 12px;
        }

        /* field guide */
        .field-guide { display: flex; flex-direction: column; gap: 10px; }
        .field-entry {
            display: flex;
            gap: 12px;
            align-items: flex-start;
            padding: 10px 12px;
            border-radius: var(--radius-sm);
            background: rgba(244, 239, 223, 0.04);
            border: 1px solid rgba(244, 239, 223, 0.06);
        }
        .field-entry .chip {
            font-family: var(--font-mono);
            font-weight: 700;
            font-size: 11px;
            letter-spacing: 0.4px;
            padding: 3px 8px;
            border-radius: 20px;
            white-space: nowrap;
            margin-top: 1px;
        }
        .field-entry .chip.can { background: rgba(43, 196, 166, 0.18); color: #7fe8d2; }
        .field-entry .chip.could { background: rgba(109, 123, 242, 0.2); color: #b3bcff; }
        .field-entry .chip.cant { background: rgba(239, 106, 95, 0.18); color: #ff9d95; }
        .field-entry .chip.couldnt { background: rgba(240, 165, 60, 0.18); color: #ffc57a; }
        .field-entry .desc { font-size: 12.5px; line-height: 1.5; color: var(--text-invert-soft); }

        /* quest trail (dots) */
        .quest-trail { display: flex; flex-wrap: wrap; gap: 7px; }
        .dot {
            width: 15px; height: 15px; border-radius: 50%;
            background: rgba(244, 239, 223, 0.12);
            border: 1px solid rgba(244, 239, 223, 0.14);
            transition: all var(--ease);
        }
        .dot.correct { background: var(--teal); border-color: var(--teal); box-shadow: 0 0 0 3px rgba(43, 196, 166, 0.18); }
        .dot.wrong { background: var(--coral); border-color: var(--coral); box-shadow: 0 0 0 3px rgba(239, 106, 95, 0.18); }
        .dot.current { border-color: var(--gold); transform: scale(1.25); }

        /* rank + ring */
        .rank-row { display: flex; align-items: center; gap: 14px; }
        .ring-wrap { position: relative; width: 68px; height: 68px; flex-shrink: 0; }
        .ring-wrap svg { transform: rotate(-90deg); }
        .ring-track { fill: none; stroke: rgba(244, 239, 223, 0.12); stroke-width: 6; }
        .ring-fill { fill: none; stroke: url(#railRingGrad); stroke-width: 6; stroke-linecap: round; transition: stroke-dashoffset 0.5s var(--ease); }
        .ring-label {
            position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
            font-family: var(--font-mono); font-weight: 700; font-size: 13px; color: var(--text-invert);
        }
        .rank-name { font-family: var(--font-display); font-weight: 600; font-size: 18px; }
        .rank-sub { font-size: 12px; color: var(--text-invert-soft); margin-top: 2px; }

        .rail-score-line {
            display: flex; justify-content: space-between; align-items: baseline;
            font-family: var(--font-mono); font-size: 13px; color: var(--text-invert-soft);
            padding-top: 4px; border-top: 1px dashed rgba(244, 239, 223, 0.14); margin-top: 14px;
        }
        .rail-score-line b { color: var(--gold-light); font-size: 15px; }

        .rail-quip {
            font-family: var(--font-display);
            font-style: italic;
            font-size: 14px;
            line-height: 1.6;
            color: var(--text-invert-soft);
        }

        .rail-section { display: none; }
        .rail-section.visible { display: block; }
    }

    /* ================= STAGE / PAGES ================= */
    .stage { min-width: 0; }

    .page {
        display: none;
        flex-direction: column;
        align-items: center;
        width: 100%;
        animation: pageEnter 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .page.active { display: flex; }

    @keyframes pageEnter {
        from { opacity: 0; transform: translateY(18px); }
        to { opacity: 1; transform: translateY(0); }
    }

    .card {
        width: 100%;
        background: var(--paper);
        border-radius: var(--radius-lg);
        padding: clamp(34px, 6.5vw, 56px) clamp(28px, 5.5vw, 48px);
        text-align: center;
        box-shadow: var(--shadow-lg);
        position: relative;
        overflow: hidden;
        border: 1px solid var(--line);
    }

    .card::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 5px;
        background: linear-gradient(90deg, var(--gold-deep), var(--gold-light), var(--teal), var(--gold-light), var(--gold-deep));
        background-size: 250% 100%;
        animation: shimmer 5s ease-in-out infinite;
    }
    @keyframes shimmer {
        0%, 100% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
    }

    .eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-family: var(--font-mono);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 1.6px;
        text-transform: uppercase;
        color: var(--gold-deep);
        background: var(--paper-soft);
        border: 1px solid var(--line);
        padding: 5px 12px;
        border-radius: 20px;
        margin-bottom: 16px;
    }

    .card h1 {
        font-family: var(--font-display);
        font-size: clamp(34px, 5.6vw, 52px);
        font-weight: 700;
        letter-spacing: -0.3px;
        color: var(--text);
        margin-bottom: 12px;
        line-height: 1.15;
    }
    .card h1 .highlight { color: var(--gold-deep); font-style: italic; }
    .card h2 {
        font-family: var(--font-display);
        font-size: clamp(25px, 4.4vw, 34px);
        font-weight: 700;
        color: var(--text);
        margin-bottom: 8px;
    }
    .subtitle {
        font-size: clamp(16px, 2.6vw, 19px);
        color: var(--text-soft);
        margin-bottom: 24px;
        line-height: 1.55;
        max-width: 44ch;
    }

    .emoji-display {
        font-size: clamp(72px, 13vw, 104px);
        margin: 8px 0 16px;
        animation: emojiBounce 2.4s ease-in-out infinite;
        line-height: 1;
        user-select: none;
    }
    @keyframes emojiBounce {
        0%, 100% { transform: translateY(0) rotate(0); }
        50% { transform: translateY(-8px) rotate(-2deg); }
    }
    .emoji-display.pulse-once { animation: emojiPulse 0.5s ease-out; }
    @keyframes emojiPulse {
        0% { transform: scale(1); }
        45% { transform: scale(1.22) rotate(3deg); }
        100% { transform: scale(1); }
    }

    /* ---- SENTENCE ---- */
    .sentence-box {
        font-family: var(--font-display);
        font-size: clamp(23px, 4vw, 31px);
        font-weight: 600;
        margin: 18px 0 24px;
        color: var(--text);
        line-height: 1.55;
        padding: 20px 26px;
        background: var(--paper-soft);
        border-radius: var(--radius);
        border: 1.5px dashed var(--gold);
        word-break: break-word;
    }
    .sentence-box .blank {
        display: inline-block;
        min-width: 76px;
        border-bottom: 3px solid var(--gold-deep);
        margin: 0 4px;
        padding: 0 6px;
        color: var(--gold-deep);
        font-weight: 700;
    }
    .sentence-context {
        font-size: clamp(14px, 2vw, 16px);
        font-weight: 700;
        letter-spacing: 0.5px;
        color: var(--text-soft);
        text-transform: uppercase;
        margin-top: -4px;
        margin-bottom: 4px;
    }

    /* ---- BUTTONS ---- */
    .btn {
        font-family: var(--font-body);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        font-size: 18px;
        font-weight: 700;
        padding: 16px 30px;
        margin: 6px;
        border: none;
        border-radius: 14px;
        cursor: pointer;
        transition: transform var(--ease), box-shadow var(--ease), background var(--ease), opacity var(--ease);
        letter-spacing: 0.1px;
        user-select: none;
        outline: none;
        box-shadow: var(--shadow-sm);
    }
    .btn:active { transform: scale(0.96); }
    .btn:focus-visible { outline: 3px solid var(--indigo); outline-offset: 3px; }

    .btn-primary {
        background: var(--ink);
        color: var(--text-invert);
        font-size: 19px;
        padding: 18px 40px;
        box-shadow: 0 10px 26px rgba(16, 20, 42, 0.28);
    }
    .btn-primary:hover { background: var(--ink-3); transform: translateY(-2px); box-shadow: 0 14px 30px rgba(16, 20, 42, 0.32); }

    .btn-outline {
        background: transparent;
        color: var(--text-soft);
        border: 1.5px solid var(--line);
        box-shadow: none;
        font-size: 14px;
        padding: 10px 20px;
    }
    .btn-outline:hover { background: var(--paper-soft); color: var(--text); border-color: var(--gold); }

    .btn-can { background: var(--teal); color: #fff; }
    .btn-can:hover { background: var(--teal-deep); transform: translateY(-2px); box-shadow: 0 10px 22px rgba(43, 196, 166, 0.35); }
    .btn-could { background: var(--indigo); color: #fff; }
    .btn-could:hover { background: var(--indigo-deep); transform: translateY(-2px); box-shadow: 0 10px 22px rgba(109, 123, 242, 0.35); }
    .btn-cant { background: var(--coral); color: #fff; }
    .btn-cant:hover { background: var(--coral-deep); transform: translateY(-2px); box-shadow: 0 10px 22px rgba(239, 106, 95, 0.35); }
    .btn-couldnt { background: var(--amber); color: #fff; }
    .btn-couldnt:hover { background: var(--amber-deep); transform: translateY(-2px); box-shadow: 0 10px 22px rgba(240, 165, 60, 0.35); }

    .btn-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 14px;
        width: 100%;
        max-width: 520px;
        margin: 6px auto 0;
    }
    .btn-grid .btn { margin: 0; width: 100%; padding: 20px 12px; font-size: clamp(17px, 2.8vw, 20px); }
    .btn-grid .btn.correct-flash { box-shadow: 0 0 0 4px rgba(43, 196, 166, 0.35) inset, var(--shadow-sm); }
    .btn-grid .btn.wrong-flash { box-shadow: 0 0 0 4px rgba(239, 106, 95, 0.35) inset, var(--shadow-sm); animation: shakeBtn 0.4s ease; }
    @keyframes shakeBtn {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-4px); }
        75% { transform: translateX(4px); }
    }

    @media (min-width: 1040px) {
        .btn-grid { max-width: 580px; gap: 16px; }
        .btn-grid .btn { padding: 22px 18px; font-size: 20px; }
    }

    /* ---- FORM ---- */
    .form-group { width: 100%; max-width: 440px; margin: 0 auto 16px; text-align: left; position: relative; }
    .form-group label {
        display: block; font-weight: 700; font-size: 13px; color: var(--text-soft);
        margin-bottom: 7px; letter-spacing: 0.8px; text-transform: uppercase;
    }
    .form-group input, .form-group select {
        width: 100%; padding: 16px 18px; font-size: 17px;
        border: 1.5px solid var(--line); border-radius: 12px;
        background: var(--paper-soft); color: var(--text);
        transition: all var(--ease); font-family: inherit; outline: none;
    }
    .form-group input:focus, .form-group select:focus {
        border-color: var(--gold-deep);
        box-shadow: 0 0 0 4px rgba(217, 169, 78, 0.14);
        background: #fff;
    }
    .form-group input::placeholder { color: #b7ae95; }

    /* ---- COUNTRY COMBOBOX (type to search + click to pick) ---- */
    .combo-list {
        position: absolute;
        left: 0; right: 0; top: calc(100% + 6px);
        max-height: 240px;
        overflow-y: auto;
        background: #fff;
        border: 1.5px solid var(--line);
        border-radius: 12px;
        box-shadow: var(--shadow-lg);
        z-index: 20;
        display: none;
    }
    .combo-list.open { display: block; }
    .combo-option {
        display: flex; align-items: center; gap: 10px;
        padding: 11px 16px; font-size: 15px; cursor: pointer;
        text-align: left;
    }
    .combo-option:hover, .combo-option.active-option { background: var(--paper-soft); }
    .combo-option .flag { font-size: 18px; }
    .combo-empty { padding: 12px 16px; font-size: 14px; color: var(--text-soft); }

    /* ---- PROGRESS BAR (mobile / in-card) ---- */
    .progress-wrap { width: 100%; max-width: 440px; margin: 0 auto 18px; }
    .progress-bar-outer { width: 100%; height: 11px; background: var(--paper-soft); border: 1px solid var(--line); border-radius: 20px; overflow: hidden; }
    .progress-bar-inner { height: 100%; background: linear-gradient(90deg, var(--gold-deep), var(--gold)); border-radius: 20px; transition: width 0.5s var(--ease); }
    .progress-text { font-family: var(--font-mono); font-size: 13px; color: var(--text-soft); margin-top: 7px; font-weight: 600; letter-spacing: 0.4px; }
    .level-badge {
        display: inline-flex; align-items: center; gap: 6px;
        font-family: var(--font-mono); font-size: 12.5px; font-weight: 700;
        letter-spacing: 0.6px; text-transform: uppercase;
        color: var(--gold-deep); background: var(--paper-soft);
        border: 1.5px solid var(--gold); border-radius: 20px;
        padding: 5px 14px; margin-bottom: 10px;
    }

    @media (min-width: 1040px) {
        /* on desktop the rail owns progress; keep the in-card bar slim/secondary */
        #page-game .progress-wrap { opacity: 0.55; }
    }

    /* ---- RESULT FEEDBACK ---- */
    .result-feedback { font-family: var(--font-display); font-size: clamp(19px, 3vw, 24px); font-weight: 700; min-height: 34px; margin: 8px 0 2px; }
    .result-feedback.correct { color: var(--teal-deep); animation: popIn 0.4s ease; }
    .result-feedback.wrong { color: var(--coral-deep); animation: popIn 0.4s ease; }
    @keyframes popIn {
        0% { transform: scale(0.75); opacity: 0; }
        100% { transform: scale(1); opacity: 1; }
    }

    /* ---- SCORE / USER TAGS (mobile-visible; deprioritized on desktop) ---- */
    .score-badge, .user-info-tag {
        display: inline-flex; align-items: center; gap: 8px;
        background: var(--paper-soft); border: 1.5px solid var(--line);
        border-radius: 50px; padding: 7px 16px; font-weight: 700; font-size: 13px;
        color: var(--text); margin-bottom: 12px;
    }
    .user-info-tag { color: var(--gold-deep); font-size: 12.5px; }

    @media (min-width: 1040px) {
        #page-game .user-info-tag { display: none; } /* shown in rail instead */
    }

    /* ---- FINAL PAGE ---- */
    .final-score-circle {
        width: clamp(112px, 19vw, 148px); height: clamp(112px, 19vw, 148px);
        border-radius: 50%;
        background: linear-gradient(150deg, var(--ink), var(--ink-3));
        display: flex; align-items: center; justify-content: center;
        font-family: var(--font-mono);
        font-size: clamp(30px, 5.6vw, 40px); font-weight: 700; color: var(--gold-light);
        margin: 16px auto; box-shadow: 0 14px 34px rgba(16, 20, 42, 0.3);
        animation: scoreCirclePop 0.6s var(--ease-bounce) forwards;
        border: 3px solid var(--gold);
    }
    @keyframes scoreCirclePop {
        0% { transform: scale(0); opacity: 0; }
        100% { transform: scale(1); opacity: 1; }
    }
    .stars { font-size: 34px; letter-spacing: 7px; margin: 8px 0; color: var(--gold-deep); }

    /* ---- LEVEL-UP TRANSITION ---- */
    .level-up-emoji {
        font-size: clamp(64px, 12vw, 96px);
        margin-bottom: 10px;
        animation: emojiPulse 0.6s ease-out;
    }
    .level-up-tag {
        font-family: var(--font-mono);
        font-size: 14px;
        font-weight: 700;
        letter-spacing: 1.6px;
        text-transform: uppercase;
        color: var(--gold-deep);
        margin-bottom: 6px;
    }
    .level-up-name {
        font-family: var(--font-display);
        font-size: clamp(30px, 5.5vw, 44px);
        font-weight: 700;
        margin-bottom: 10px;
    }
    .level-up-desc {
        font-size: clamp(15px, 2.4vw, 18px);
        color: var(--text-soft);
        max-width: 42ch;
        margin: 0 auto 24px;
        line-height: 1.55;
    }

    .hidden { display: none !important; }
    .mt-2 { margin-top: 8px; }
    .mt-3 { margin-top: 18px; }

    @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after { animation-duration: 0.001ms !important; animation-iteration-count: 1 !important; }
    }
</style>
</head>
<body>

    <div class="shell">

        <!-- ============ DESKTOP RAIL ============ -->
        <aside class="rail">
            <div class="rail-card rail-brand">
                <div class="mark">🎖️</div>
                <div>
                    <div class="name">Compound Word Quest</div>
                    <div class="tag">Grammar Field Academy</div>
                </div>
            </div>

            <!-- Field guide — shown on welcome & userinfo -->
            <div class="rail-card rail-section" id="railGuide">
                <div class="rail-section-title">Field Guide</div>
                <div class="field-guide">
                    <div class="field-entry"><span class="chip can">CAN</span><span class="desc">Ability right now — "I can swim."</span></div>
                    <div class="field-entry"><span class="chip could">COULD</span><span class="desc">Ability in the past — "I could swim at age five."</span></div>
                    <div class="field-entry"><span class="chip cant">CAN'T</span><span class="desc">Inability right now — "I can't fly."</span></div>
                    <div class="field-entry"><span class="chip couldnt">COULDN'T</span><span class="desc">Inability in the past — "I couldn't read yet."</span></div>
                </div>
            </div>

            <!-- Live quest progress — shown during gameplay -->
            <div class="rail-card rail-section" id="railProgress">
                <div class="rail-section-title">Quest Progress</div>
                <div class="rank-row">
                    <div class="ring-wrap">
                        <svg viewBox="0 0 68 68" width="68" height="68">
                            <defs>
                                <linearGradient id="railRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stop-color="#f0cf8e" />
                                    <stop offset="100%" stop-color="#d9a94e" />
                                </linearGradient>
                            </defs>
                            <circle class="ring-track" cx="34" cy="34" r="28"></circle>
                            <circle class="ring-fill" id="railRing" cx="34" cy="34" r="28" stroke-dasharray="175.9" stroke-dashoffset="175.9"></circle>
                        </svg>
                        <div class="ring-label" id="railRingLabel">0%</div>
                    </div>
                    <div>
                        <div class="rank-name" id="railRank">Recruit</div>
                        <div class="rank-sub" id="railPlayerLine">Player</div>
                    </div>
                </div>
                <div class="quest-trail mt-3" id="railTrail"></div>
                <div class="rail-score-line">
                    <span>Score</span>
                    <b id="railScore">0 / 0</b>
                </div>
            </div>

            <!-- Final recap -->
            <div class="rail-card rail-section" id="railFinal">
                <div class="rail-section-title">Final Rank</div>
                <div class="rank-row">
                    <div class="ring-wrap">
                        <svg viewBox="0 0 68 68" width="68" height="68">
                            <circle class="ring-track" cx="34" cy="34" r="28"></circle>
                            <circle class="ring-fill" id="railRingFinal" cx="34" cy="34" r="28" stroke-dasharray="175.9" stroke-dashoffset="0" stroke="var(--gold)"></circle>
                        </svg>
                        <div class="ring-label" id="railRingFinalLabel">100%</div>
                    </div>
                    <div>
                        <div class="rank-name" id="railFinalRank">Ace</div>
                        <div class="rank-sub">Well earned.</div>
                    </div>
                </div>
                <p class="rail-quip mt-3" id="railQuip">"Every mistake is just a fact you now know."</p>
            </div>
        </aside>

        <!-- ============ STAGE ============ -->
        <main class="stage">

        <!-- ============ PAGE 1: WELCOME ============ -->
        <div class="page active" id="page-welcome">
            <div class="card">
                <div class="eyebrow">✦ Grammar Field Academy</div>
                <div class="emoji-display">🌟</div>
                <h1>Welcome to <span class="highlight">Compound Word Quest</span></h1>
                <p class="subtitle">
                    Master <strong>can</strong>, <strong>could</strong>, <strong>can't</strong> and <strong>couldn't</strong> — one emoji challenge at a time.
                </p>
                <p style="color:var(--text-soft);font-size:13px;margin-bottom:20px;">
                    Built for English learners of every age.
                </p>
                <button class="btn btn-primary" onclick="goToPage('page-userinfo')">
                    Begin the Quest →
                </button>
            </div>
        </div>

        <!-- ============ PAGE 2: USER INFO ============ -->
        <div class="page" id="page-userinfo">
            <div class="card">
                <div class="eyebrow">✦ Step 1 of 2</div>
                <h2>Tell us about <span class="highlight">yourself</span></h2>
                <p class="subtitle">We'll personalize your quest card.</p>

                <div class="form-group">
                    <label for="userName">Your Name</label>
                    <input type="text" id="userName" placeholder="e.g. Maria" maxlength="40" autocomplete="name">
                </div>
                <div class="form-group">
                    <label for="userAge">Age</label>
                    <input type="number" id="userAge" placeholder="e.g. 12" min="3" max="120" autocomplete="off">
                </div>
                <div class="form-group">
                    <label for="userCountry">Country</label>
                    <input type="text" id="userCountry" placeholder="Type or click to choose your country…" autocomplete="off" role="combobox" aria-expanded="false" aria-autocomplete="list">
                    <div class="combo-list" id="countryList"></div>
                </div>

                <button class="btn btn-primary mt-3" onclick="validateAndStart()">
                    Start the Game
                </button>
                <button class="btn btn-outline mt-2" onclick="goToPage('page-welcome')">
                    ← Back
                </button>
                <p id="formError" style="color:var(--coral-deep);font-weight:600;min-height:20px;margin-top:8px;font-size:13px;"></p>
            </div>
        </div>

        <!-- ============ PAGE 3: GAME ============ -->
        <div class="page" id="page-game">
            <div class="card">
                <div class="user-info-tag" id="gameUserTag">Player</div>
                <div class="level-badge" id="gameLevelBadge">Level 1 / 4</div>
                <h2 style="margin-bottom:2px;">Choose the right word</h2>

                <div class="progress-wrap">
                    <div class="progress-bar-outer">
                        <div class="progress-bar-inner" id="progressBar" style="width:0%;"></div>
                    </div>
                    <div class="progress-text" id="progressText">Question 0 / 0</div>
                </div>

                <div class="score-badge">
                    <span id="scoreDisplay">Score: 0</span>
                </div>

                <div class="emoji-display" id="gameEmoji">🤔</div>

                <div class="sentence-box" id="gameSentence">
                    Loading<span class="blank">___</span>...
                </div>

                <div class="btn-grid">
                    <button class="btn btn-can" data-choice="can" onclick="answer('can')">CAN</button>
                    <button class="btn btn-could" data-choice="could" onclick="answer('could')">COULD</button>
                    <button class="btn btn-cant" data-choice="can't" onclick="answer('can\'t')">CAN'T</button>
                    <button class="btn btn-couldnt" data-choice="couldn't" onclick="answer('couldn\'t')">COULDN'T</button>
                </div>

                <div class="result-feedback" id="gameResult"></div>
                <div id="correctAnswerReveal" style="font-size:15px;font-weight:700;color:var(--coral-deep);min-height:24px;margin-top:2px;"></div>
            </div>
        </div>

        <!-- ============ PAGE 3.5: LEVEL UP ============ -->
        <div class="page" id="page-levelup">
            <div class="card">
                <div class="level-up-tag" id="levelUpTag">Level 2 / 4</div>
                <div class="level-up-emoji" id="levelUpEmoji">📖</div>
                <div class="level-up-name" id="levelUpName">Past Ability</div>
                <p class="level-up-desc" id="levelUpDesc">Time to practice "could" — ability in the past.</p>
                <button class="btn btn-primary" onclick="continueAfterLevelUp()">
                    Continue →
                </button>
            </div>
        </div>

        <!-- ============ PAGE 4: FINAL RESULTS ============ -->
        <div class="page" id="page-final">
            <div class="card">
                <div class="eyebrow">✦ Quest Complete</div>
                <div class="emoji-display" id="finalEmoji">🏆</div>
                <h1 id="finalTitle">Amazing Job!</h1>
                <p id="finalUserName" style="font-size:16px;color:var(--text-soft);font-weight:600;"></p>
                <div class="final-score-circle" id="finalScoreCircle">0</div>
                <div class="stars" id="finalStars">★★★</div>
                <p style="font-size:15px;color:var(--text-soft);margin:8px 0;" id="finalMessage"></p>
                <button class="btn btn-primary mt-3" onclick="restartGame()">
                    Play Again
                </button>
                <button class="btn btn-outline mt-2" onclick="goToPage('page-welcome')">
                    Home
                </button>
            </div>
        </div>

        </main>
    </div>

    <script>
        (function() {
            // ──────────────────────────────────────
            // QUESTION BANK — includes can, could, can't, couldn't
            // ──────────────────────────────────────
            // Questions are grouped into 4 levels of 7, difficulty increasing:
            // L1 can (present ability) → L2 could (past ability) →
            // L3 can't (present inability) → L4 couldn't (past inability, hardest)
            const LEVELS = [
                { name: 'Present Ability',  tag: 'CAN',      emoji: '🚴', desc: 'Warm up with "can" — things you\u2019re able to do right now.' },
                { name: 'Past Ability',     tag: 'COULD',    emoji: '📖', desc: 'Now try "could" — things you were able to do in the past.' },
                { name: 'Present Inability',tag: "CAN'T",    emoji: '🚁', desc: 'Getting trickier: "can\u2019t" — things you\u2019re unable to do now.' },
                { name: 'Past Inability',   tag: "COULDN'T", emoji: '🌙', desc: 'Final level: "couldn\u2019t" — things you weren\u2019t able to do back then.' },
            ];

            const questions = [
                { level: 1, emoji: "🚴", text: "Now I ___ ride a bike very well.", answer: "can" },
                { level: 1, emoji: "🏊", text: "I ___ swim across the pool easily now.", answer: "can" },
                { level: 1, emoji: "📖", text: "I ___ read big chapter books by myself.", answer: "can" },
                { level: 1, emoji: "✏️", text: "I ___ write my full name neatly.", answer: "can" },
                { level: 1, emoji: "⚽", text: "I ___ kick a football really far.", answer: "can" },
                { level: 1, emoji: "🎨", text: "I ___ paint beautiful pictures.", answer: "can" },
                { level: 1, emoji: "💻", text: "I ___ use a computer for my homework.", answer: "can" },

                { level: 2, emoji: "👶", text: "When I was one, I ___ walk a little bit.", answer: "could" },
                { level: 2, emoji: "📚", text: "When I was younger, I ___ read short words.", answer: "could" },
                { level: 2, emoji: "🎹", text: "When I was five, I ___ play simple songs on the piano.", answer: "could" },
                { level: 2, emoji: "🍼", text: "As a baby, I ___ drink from a bottle by myself.", answer: "could" },
                { level: 2, emoji: "🚗", text: "When I was little, I ___ ride a toy car.", answer: "could" },
                { level: 2, emoji: "🗣️", text: "At age two, I ___ say a few words.", answer: "could" },
                { level: 2, emoji: "🏃", text: "Last year, I ___ run faster than my friends.", answer: "could" },

                { level: 3, emoji: "🚁", text: "I ___ fly a real helicopter right now.", answer: "can't" },
                { level: 3, emoji: "🌊", text: "I ___ breathe underwater like a fish.", answer: "can't" },
                { level: 3, emoji: "🦸", text: "I ___ lift a car with my bare hands.", answer: "can't" },
                { level: 3, emoji: "🌍", text: "I ___ speak every language in the world.", answer: "can't" },
                { level: 3, emoji: "🦅", text: "I ___ see things from 5 kilometers away.", answer: "can't" },
                { level: 3, emoji: "⏰", text: "I ___ stop time, unfortunately.", answer: "can't" },
                { level: 3, emoji: "🎸", text: "I ___ play the electric guitar yet.", answer: "can't" },

                { level: 4, emoji: "🍴", text: "When I was a baby, I ___ use a fork and knife.", answer: "couldn't" },
                { level: 4, emoji: "🚗", text: "At age five, I ___ drive a real car.", answer: "couldn't" },
                { level: 4, emoji: "📝", text: "Last year, I ___ write a whole essay by myself.", answer: "couldn't" },
                { level: 4, emoji: "🏋️", text: "When I was six, I ___ lift heavy weights.", answer: "couldn't" },
                { level: 4, emoji: "💼", text: "As a toddler, I ___ go to work in an office.", answer: "couldn't" },
                { level: 4, emoji: "📱", text: "When I was three, I ___ use a smartphone properly.", answer: "couldn't" },
                { level: 4, emoji: "🌙", text: "When I was very young, I ___ stay awake past 8 PM.", answer: "couldn't" },
            ];

            // Context icon shown beside each emoji: ✅ = ability, ❌ = inability
            function contextIconFor(answer) {
                return answer.indexOf("n't") !== -1 ? '❌' : '✅';
            }

            const RING_CIRC = 175.9; // 2 * PI * 28

            // ──────────────────────────────────────
            // STATE
            // ──────────────────────────────────────
            let userName = '';
            let userAge = '';
            let userCountry = '';
            let score = 0;
            let currentIndex = 0;
            let shuffledQuestions = [];
            let answeredCurrent = false;
            let totalQuestions = questions.length;
            let resultsLog = []; // true/false per answered question, in order
            let lastLevelShown = 0; // tracks the last level-up screen shown

            // ──────────────────────────────────────
            // DOM REFS
            // ──────────────────────────────────────
            const inputName = document.getElementById('userName');
            const inputAge = document.getElementById('userAge');
            const inputCountry = document.getElementById('userCountry');
            const formError = document.getElementById('formError');

            const gameUserTag = document.getElementById('gameUserTag');
            const gameLevelBadge = document.getElementById('gameLevelBadge');
            const gameEmoji = document.getElementById('gameEmoji');
            const gameSentence = document.getElementById('gameSentence');
            const gameResult = document.getElementById('gameResult');
            const correctAnswerReveal = document.getElementById('correctAnswerReveal');
            const scoreDisplay = document.getElementById('scoreDisplay');
            const progressBar = document.getElementById('progressBar');
            const progressText = document.getElementById('progressText');

            const countryListEl = document.getElementById('countryList');
            const levelUpTag = document.getElementById('levelUpTag');
            const levelUpEmoji = document.getElementById('levelUpEmoji');
            const levelUpName = document.getElementById('levelUpName');
            const levelUpDesc = document.getElementById('levelUpDesc');

            const finalEmoji = document.getElementById('finalEmoji');
            const finalTitle = document.getElementById('finalTitle');
            const finalUserName = document.getElementById('finalUserName');
            const finalScoreCircle = document.getElementById('finalScoreCircle');
            const finalStars = document.getElementById('finalStars');
            const finalMessage = document.getElementById('finalMessage');

            // Rail refs (desktop)
            const railGuide = document.getElementById('railGuide');
            const railProgress = document.getElementById('railProgress');
            const railFinal = document.getElementById('railFinal');
            const railRing = document.getElementById('railRing');
            const railRingLabel = document.getElementById('railRingLabel');
            const railRank = document.getElementById('railRank');
            const railPlayerLine = document.getElementById('railPlayerLine');
            const railTrail = document.getElementById('railTrail');
            const railScore = document.getElementById('railScore');
            const railRingFinal = document.getElementById('railRingFinal');
            const railRingFinalLabel = document.getElementById('railRingFinalLabel');
            const railFinalRank = document.getElementById('railFinalRank');
            const railQuip = document.getElementById('railQuip');

            const quips = [
                "\u201CEvery mistake is just a fact you now know.\u201D",
                "\u201CFluency is a thousand small guesses, corrected.\u201D",
                "\u201CThe past tense of can is the future tense of confidence.\u201D",
                "\u201CWell-earned. On to the next quest.\u201D"
            ];

            // ──────────────────────────────────────
            // COUNTRY LIST — all ISO 3166-1 countries/territories, A → Z
            // ──────────────────────────────────────
            const COUNTRIES = [
            {code:'AF',name:'Afghanistan',flag:'🇦🇫'},
            {code:'AL',name:'Albania',flag:'🇦🇱'},
            {code:'DZ',name:'Algeria',flag:'🇩🇿'},
            {code:'AS',name:'American Samoa',flag:'🇦🇸'},
            {code:'AD',name:'Andorra',flag:'🇦🇩'},
            {code:'AO',name:'Angola',flag:'🇦🇴'},
            {code:'AI',name:'Anguilla',flag:'🇦🇮'},
            {code:'AQ',name:'Antarctica',flag:'🇦🇶'},
            {code:'AG',name:'Antigua and Barbuda',flag:'🇦🇬'},
            {code:'AR',name:'Argentina',flag:'🇦🇷'},
            {code:'AM',name:'Armenia',flag:'🇦🇲'},
            {code:'AW',name:'Aruba',flag:'🇦🇼'},
            {code:'AU',name:'Australia',flag:'🇦🇺'},
            {code:'AT',name:'Austria',flag:'🇦🇹'},
            {code:'AZ',name:'Azerbaijan',flag:'🇦🇿'},
            {code:'BS',name:'Bahamas',flag:'🇧🇸'},
            {code:'BH',name:'Bahrain',flag:'🇧🇭'},
            {code:'BD',name:'Bangladesh',flag:'🇧🇩'},
            {code:'BB',name:'Barbados',flag:'🇧🇧'},
            {code:'BY',name:'Belarus',flag:'🇧🇾'},
            {code:'BE',name:'Belgium',flag:'🇧🇪'},
            {code:'BZ',name:'Belize',flag:'🇧🇿'},
            {code:'BJ',name:'Benin',flag:'🇧🇯'},
            {code:'BM',name:'Bermuda',flag:'🇧🇲'},
            {code:'BT',name:'Bhutan',flag:'🇧🇹'},
            {code:'BO',name:'Bolivia',flag:'🇧🇴'},
            {code:'BQ',name:'Bonaire, Sint Eustatius and Saba',flag:'🇧🇶'},
            {code:'BA',name:'Bosnia and Herzegovina',flag:'🇧🇦'},
            {code:'BW',name:'Botswana',flag:'🇧🇼'},
            {code:'BV',name:'Bouvet Island',flag:'🇧🇻'},
            {code:'BR',name:'Brazil',flag:'🇧🇷'},
            {code:'IO',name:'British Indian Ocean Territory',flag:'🇮🇴'},
            {code:'BN',name:'Brunei Darussalam',flag:'🇧🇳'},
            {code:'BG',name:'Bulgaria',flag:'🇧🇬'},
            {code:'BF',name:'Burkina Faso',flag:'🇧🇫'},
            {code:'BI',name:'Burundi',flag:'🇧🇮'},
            {code:'CV',name:'Cabo Verde',flag:'🇨🇻'},
            {code:'KH',name:'Cambodia',flag:'🇰🇭'},
            {code:'CM',name:'Cameroon',flag:'🇨🇲'},
            {code:'CA',name:'Canada',flag:'🇨🇦'},
            {code:'KY',name:'Cayman Islands',flag:'🇰🇾'},
            {code:'CF',name:'Central African Republic',flag:'🇨🇫'},
            {code:'TD',name:'Chad',flag:'🇹🇩'},
            {code:'CL',name:'Chile',flag:'🇨🇱'},
            {code:'CN',name:'China',flag:'🇨🇳'},
            {code:'CX',name:'Christmas Island',flag:'🇨🇽'},
            {code:'CC',name:'Cocos (Keeling) Islands',flag:'🇨🇨'},
            {code:'CO',name:'Colombia',flag:'🇨🇴'},
            {code:'KM',name:'Comoros',flag:'🇰🇲'},
            {code:'CG',name:'Congo',flag:'🇨🇬'},
            {code:'CD',name:'Congo, The Democratic Republic of the',flag:'🇨🇩'},
            {code:'CK',name:'Cook Islands',flag:'🇨🇰'},
            {code:'CR',name:'Costa Rica',flag:'🇨🇷'},
            {code:'HR',name:'Croatia',flag:'🇭🇷'},
            {code:'CU',name:'Cuba',flag:'🇨🇺'},
            {code:'CW',name:'Curaçao',flag:'🇨🇼'},
            {code:'CY',name:'Cyprus',flag:'🇨🇾'},
            {code:'CZ',name:'Czechia',flag:'🇨🇿'},
            {code:'CI',name:'Côte d\'Ivoire',flag:'🇨🇮'},
            {code:'DK',name:'Denmark',flag:'🇩🇰'},
            {code:'DJ',name:'Djibouti',flag:'🇩🇯'},
            {code:'DM',name:'Dominica',flag:'🇩🇲'},
            {code:'DO',name:'Dominican Republic',flag:'🇩🇴'},
            {code:'EC',name:'Ecuador',flag:'🇪🇨'},
            {code:'EG',name:'Egypt',flag:'🇪🇬'},
            {code:'SV',name:'El Salvador',flag:'🇸🇻'},
            {code:'GQ',name:'Equatorial Guinea',flag:'🇬🇶'},
            {code:'ER',name:'Eritrea',flag:'🇪🇷'},
            {code:'EE',name:'Estonia',flag:'🇪🇪'},
            {code:'SZ',name:'Eswatini',flag:'🇸🇿'},
            {code:'ET',name:'Ethiopia',flag:'🇪🇹'},
            {code:'FK',name:'Falkland Islands (Malvinas)',flag:'🇫🇰'},
            {code:'FO',name:'Faroe Islands',flag:'🇫🇴'},
            {code:'FJ',name:'Fiji',flag:'🇫🇯'},
            {code:'FI',name:'Finland',flag:'🇫🇮'},
            {code:'FR',name:'France',flag:'🇫🇷'},
            {code:'GF',name:'French Guiana',flag:'🇬🇫'},
            {code:'PF',name:'French Polynesia',flag:'🇵🇫'},
            {code:'TF',name:'French Southern Territories',flag:'🇹🇫'},
            {code:'GA',name:'Gabon',flag:'🇬🇦'},
            {code:'GM',name:'Gambia',flag:'🇬🇲'},
            {code:'GE',name:'Georgia',flag:'🇬🇪'},
            {code:'DE',name:'Germany',flag:'🇩🇪'},
            {code:'GH',name:'Ghana',flag:'🇬🇭'},
            {code:'GI',name:'Gibraltar',flag:'🇬🇮'},
            {code:'GR',name:'Greece',flag:'🇬🇷'},
            {code:'GL',name:'Greenland',flag:'🇬🇱'},
            {code:'GD',name:'Grenada',flag:'🇬🇩'},
            {code:'GP',name:'Guadeloupe',flag:'🇬🇵'},
            {code:'GU',name:'Guam',flag:'🇬🇺'},
            {code:'GT',name:'Guatemala',flag:'🇬🇹'},
            {code:'GG',name:'Guernsey',flag:'🇬🇬'},
            {code:'GN',name:'Guinea',flag:'🇬🇳'},
            {code:'GW',name:'Guinea-Bissau',flag:'🇬🇼'},
            {code:'GY',name:'Guyana',flag:'🇬🇾'},
            {code:'HT',name:'Haiti',flag:'🇭🇹'},
            {code:'HM',name:'Heard Island and McDonald Islands',flag:'🇭🇲'},
            {code:'VA',name:'Holy See (Vatican City State)',flag:'🇻🇦'},
            {code:'HN',name:'Honduras',flag:'🇭🇳'},
            {code:'HK',name:'Hong Kong',flag:'🇭🇰'},
            {code:'HU',name:'Hungary',flag:'🇭🇺'},
            {code:'IS',name:'Iceland',flag:'🇮🇸'},
            {code:'IN',name:'India',flag:'🇮🇳'},
            {code:'ID',name:'Indonesia',flag:'🇮🇩'},
            {code:'IR',name:'Iran',flag:'🇮🇷'},
            {code:'IQ',name:'Iraq',flag:'🇮🇶'},
            {code:'IE',name:'Ireland',flag:'🇮🇪'},
            {code:'IM',name:'Isle of Man',flag:'🇮🇲'},
            {code:'IL',name:'Israel',flag:'🇮🇱'},
            {code:'IT',name:'Italy',flag:'🇮🇹'},
            {code:'JM',name:'Jamaica',flag:'🇯🇲'},
            {code:'JP',name:'Japan',flag:'🇯🇵'},
            {code:'JE',name:'Jersey',flag:'🇯🇪'},
            {code:'JO',name:'Jordan',flag:'🇯🇴'},
            {code:'KZ',name:'Kazakhstan',flag:'🇰🇿'},
            {code:'KE',name:'Kenya',flag:'🇰🇪'},
            {code:'KI',name:'Kiribati',flag:'🇰🇮'},
            {code:'KW',name:'Kuwait',flag:'🇰🇼'},
            {code:'KG',name:'Kyrgyzstan',flag:'🇰🇬'},
            {code:'LA',name:'Laos',flag:'🇱🇦'},
            {code:'LV',name:'Latvia',flag:'🇱🇻'},
            {code:'LB',name:'Lebanon',flag:'🇱🇧'},
            {code:'LS',name:'Lesotho',flag:'🇱🇸'},
            {code:'LR',name:'Liberia',flag:'🇱🇷'},
            {code:'LY',name:'Libya',flag:'🇱🇾'},
            {code:'LI',name:'Liechtenstein',flag:'🇱🇮'},
            {code:'LT',name:'Lithuania',flag:'🇱🇹'},
            {code:'LU',name:'Luxembourg',flag:'🇱🇺'},
            {code:'MO',name:'Macao',flag:'🇲🇴'},
            {code:'MG',name:'Madagascar',flag:'🇲🇬'},
            {code:'MW',name:'Malawi',flag:'🇲🇼'},
            {code:'MY',name:'Malaysia',flag:'🇲🇾'},
            {code:'MV',name:'Maldives',flag:'🇲🇻'},
            {code:'ML',name:'Mali',flag:'🇲🇱'},
            {code:'MT',name:'Malta',flag:'🇲🇹'},
            {code:'MH',name:'Marshall Islands',flag:'🇲🇭'},
            {code:'MQ',name:'Martinique',flag:'🇲🇶'},
            {code:'MR',name:'Mauritania',flag:'🇲🇷'},
            {code:'MU',name:'Mauritius',flag:'🇲🇺'},
            {code:'YT',name:'Mayotte',flag:'🇾🇹'},
            {code:'MX',name:'Mexico',flag:'🇲🇽'},
            {code:'FM',name:'Micronesia, Federated States of',flag:'🇫🇲'},
            {code:'MD',name:'Moldova',flag:'🇲🇩'},
            {code:'MC',name:'Monaco',flag:'🇲🇨'},
            {code:'MN',name:'Mongolia',flag:'🇲🇳'},
            {code:'ME',name:'Montenegro',flag:'🇲🇪'},
            {code:'MS',name:'Montserrat',flag:'🇲🇸'},
            {code:'MA',name:'Morocco',flag:'🇲🇦'},
            {code:'MZ',name:'Mozambique',flag:'🇲🇿'},
            {code:'MM',name:'Myanmar',flag:'🇲🇲'},
            {code:'NA',name:'Namibia',flag:'🇳🇦'},
            {code:'NR',name:'Nauru',flag:'🇳🇷'},
            {code:'NP',name:'Nepal',flag:'🇳🇵'},
            {code:'NL',name:'Netherlands',flag:'🇳🇱'},
            {code:'NC',name:'New Caledonia',flag:'🇳🇨'},
            {code:'NZ',name:'New Zealand',flag:'🇳🇿'},
            {code:'NI',name:'Nicaragua',flag:'🇳🇮'},
            {code:'NE',name:'Niger',flag:'🇳🇪'},
            {code:'NG',name:'Nigeria',flag:'🇳🇬'},
            {code:'NU',name:'Niue',flag:'🇳🇺'},
            {code:'NF',name:'Norfolk Island',flag:'🇳🇫'},
            {code:'KP',name:'North Korea',flag:'🇰🇵'},
            {code:'MK',name:'North Macedonia',flag:'🇲🇰'},
            {code:'MP',name:'Northern Mariana Islands',flag:'🇲🇵'},
            {code:'NO',name:'Norway',flag:'🇳🇴'},
            {code:'OM',name:'Oman',flag:'🇴🇲'},
            {code:'PK',name:'Pakistan',flag:'🇵🇰'},
            {code:'PW',name:'Palau',flag:'🇵🇼'},
            {code:'PS',name:'Palestine, State of',flag:'🇵🇸'},
            {code:'PA',name:'Panama',flag:'🇵🇦'},
            {code:'PG',name:'Papua New Guinea',flag:'🇵🇬'},
            {code:'PY',name:'Paraguay',flag:'🇵🇾'},
            {code:'PE',name:'Peru',flag:'🇵🇪'},
            {code:'PH',name:'Philippines',flag:'🇵🇭'},
            {code:'PN',name:'Pitcairn',flag:'🇵🇳'},
            {code:'PL',name:'Poland',flag:'🇵🇱'},
            {code:'PT',name:'Portugal',flag:'🇵🇹'},
            {code:'PR',name:'Puerto Rico',flag:'🇵🇷'},
            {code:'QA',name:'Qatar',flag:'🇶🇦'},
            {code:'RO',name:'Romania',flag:'🇷🇴'},
            {code:'RU',name:'Russian Federation',flag:'🇷🇺'},
            {code:'RW',name:'Rwanda',flag:'🇷🇼'},
            {code:'RE',name:'Réunion',flag:'🇷🇪'},
            {code:'BL',name:'Saint Barthélemy',flag:'🇧🇱'},
            {code:'SH',name:'Saint Helena, Ascension and Tristan da Cunha',flag:'🇸🇭'},
            {code:'KN',name:'Saint Kitts and Nevis',flag:'🇰🇳'},
            {code:'LC',name:'Saint Lucia',flag:'🇱🇨'},
            {code:'MF',name:'Saint Martin (French part)',flag:'🇲🇫'},
            {code:'PM',name:'Saint Pierre and Miquelon',flag:'🇵🇲'},
            {code:'VC',name:'Saint Vincent and the Grenadines',flag:'🇻🇨'},
            {code:'WS',name:'Samoa',flag:'🇼🇸'},
            {code:'SM',name:'San Marino',flag:'🇸🇲'},
            {code:'ST',name:'Sao Tome and Principe',flag:'🇸🇹'},
            {code:'SA',name:'Saudi Arabia',flag:'🇸🇦'},
            {code:'SN',name:'Senegal',flag:'🇸🇳'},
            {code:'RS',name:'Serbia',flag:'🇷🇸'},
            {code:'SC',name:'Seychelles',flag:'🇸🇨'},
            {code:'SL',name:'Sierra Leone',flag:'🇸🇱'},
            {code:'SG',name:'Singapore',flag:'🇸🇬'},
            {code:'SX',name:'Sint Maarten (Dutch part)',flag:'🇸🇽'},
            {code:'SK',name:'Slovakia',flag:'🇸🇰'},
            {code:'SI',name:'Slovenia',flag:'🇸🇮'},
            {code:'SB',name:'Solomon Islands',flag:'🇸🇧'},
            {code:'SO',name:'Somalia',flag:'🇸🇴'},
            {code:'ZA',name:'South Africa',flag:'🇿🇦'},
            {code:'GS',name:'South Georgia and the South Sandwich Islands',flag:'🇬🇸'},
            {code:'KR',name:'South Korea',flag:'🇰🇷'},
            {code:'SS',name:'South Sudan',flag:'🇸🇸'},
            {code:'ES',name:'Spain',flag:'🇪🇸'},
            {code:'LK',name:'Sri Lanka',flag:'🇱🇰'},
            {code:'SD',name:'Sudan',flag:'🇸🇩'},
            {code:'SR',name:'Suriname',flag:'🇸🇷'},
            {code:'SJ',name:'Svalbard and Jan Mayen',flag:'🇸🇯'},
            {code:'SE',name:'Sweden',flag:'🇸🇪'},
            {code:'CH',name:'Switzerland',flag:'🇨🇭'},
            {code:'SY',name:'Syria',flag:'🇸🇾'},
            {code:'TW',name:'Taiwan',flag:'🇹🇼'},
            {code:'TJ',name:'Tajikistan',flag:'🇹🇯'},
            {code:'TZ',name:'Tanzania',flag:'🇹🇿'},
            {code:'TH',name:'Thailand',flag:'🇹🇭'},
            {code:'TL',name:'Timor-Leste',flag:'🇹🇱'},
            {code:'TG',name:'Togo',flag:'🇹🇬'},
            {code:'TK',name:'Tokelau',flag:'🇹🇰'},
            {code:'TO',name:'Tonga',flag:'🇹🇴'},
            {code:'TT',name:'Trinidad and Tobago',flag:'🇹🇹'},
            {code:'TN',name:'Tunisia',flag:'🇹🇳'},
            {code:'TM',name:'Turkmenistan',flag:'🇹🇲'},
            {code:'TC',name:'Turks and Caicos Islands',flag:'🇹🇨'},
            {code:'TV',name:'Tuvalu',flag:'🇹🇻'},
            {code:'TR',name:'Türkiye',flag:'🇹🇷'},
            {code:'UG',name:'Uganda',flag:'🇺🇬'},
            {code:'UA',name:'Ukraine',flag:'🇺🇦'},
            {code:'AE',name:'United Arab Emirates',flag:'🇦🇪'},
            {code:'GB',name:'United Kingdom',flag:'🇬🇧'},
            {code:'US',name:'United States',flag:'🇺🇸'},
            {code:'UM',name:'United States Minor Outlying Islands',flag:'🇺🇲'},
            {code:'UY',name:'Uruguay',flag:'🇺🇾'},
            {code:'UZ',name:'Uzbekistan',flag:'🇺🇿'},
            {code:'VU',name:'Vanuatu',flag:'🇻🇺'},
            {code:'VE',name:'Venezuela',flag:'🇻🇪'},
            {code:'VN',name:'Vietnam',flag:'🇻🇳'},
            {code:'VG',name:'Virgin Islands, British',flag:'🇻🇬'},
            {code:'VI',name:'Virgin Islands, U.S.',flag:'🇻🇮'},
            {code:'WF',name:'Wallis and Futuna',flag:'🇼🇫'},
            {code:'EH',name:'Western Sahara',flag:'🇪🇭'},
            {code:'YE',name:'Yemen',flag:'🇾🇪'},
            {code:'ZM',name:'Zambia',flag:'🇿🇲'},
            {code:'ZW',name:'Zimbabwe',flag:'🇿🇼'},
            {code:'AX',name:'Åland Islands',flag:'🇦🇽'}
            ].sort((a, b) => a.name.localeCompare(b.name));

            // ──────────────────────────────────────
            // COUNTRY COMBOBOX — type to filter, click to pick
            // ──────────────────────────────────────
            let countryActiveIndex = -1;
            let countryFiltered = [];

            function renderCountryOptions(list) {
                countryListEl.innerHTML = '';
                if (!list.length) {
                    const empty = document.createElement('div');
                    empty.className = 'combo-empty';
                    empty.textContent = 'No matching country — check the spelling.';
                    countryListEl.appendChild(empty);
                    return;
                }
                list.forEach((c, i) => {
                    const opt = document.createElement('div');
                    opt.className = 'combo-option';
                    opt.setAttribute('role', 'option');
                    opt.dataset.index = i;
                    opt.innerHTML = `<span class="flag">${c.flag}</span><span>${c.name}</span>`;
                    opt.addEventListener('mousedown', (e) => {
                        e.preventDefault();
                        selectCountry(c);
                    });
                    countryListEl.appendChild(opt);
                });
            }

            function openCountryList(list) {
                countryFiltered = list;
                countryActiveIndex = -1;
                renderCountryOptions(list);
                countryListEl.classList.add('open');
                inputCountry.setAttribute('aria-expanded', 'true');
            }

            function closeCountryList() {
                countryListEl.classList.remove('open');
                inputCountry.setAttribute('aria-expanded', 'false');
            }

            function selectCountry(c) {
                inputCountry.value = `${c.flag} ${c.name}`;
                inputCountry.dataset.selected = c.name;
                closeCountryList();
            }

            function filterCountries(query) {
                const q = query.trim().toLowerCase();
                if (!q) return COUNTRIES;
                return COUNTRIES.filter(c => c.name.toLowerCase().includes(q));
            }

            inputCountry.addEventListener('focus', () => {
                openCountryList(filterCountries(inputCountry.value));
            });
            inputCountry.addEventListener('input', () => {
                inputCountry.dataset.selected = '';
                openCountryList(filterCountries(inputCountry.value));
            });
            inputCountry.addEventListener('keydown', (e) => {
                const options = countryListEl.querySelectorAll('.combo-option');
                if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    if (!countryListEl.classList.contains('open')) { openCountryList(filterCountries(inputCountry.value)); return; }
                    countryActiveIndex = Math.min(countryActiveIndex + 1, options.length - 1);
                } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    countryActiveIndex = Math.max(countryActiveIndex - 1, 0);
                } else if (e.key === 'Enter') {
                    if (countryActiveIndex >= 0 && countryFiltered[countryActiveIndex]) {
                        e.preventDefault();
                        selectCountry(countryFiltered[countryActiveIndex]);
                    }
                    return;
                } else if (e.key === 'Escape') {
                    closeCountryList();
                    return;
                } else {
                    return;
                }
                options.forEach(o => o.classList.remove('active-option'));
                if (options[countryActiveIndex]) {
                    options[countryActiveIndex].classList.add('active-option');
                    options[countryActiveIndex].scrollIntoView({ block: 'nearest' });
                }
            });
            document.addEventListener('click', (e) => {
                if (!inputCountry.contains(e.target) && !countryListEl.contains(e.target)) {
                    closeCountryList();
                }
            });

            // ──────────────────────────────────────
            // RANK LOGIC
            // ──────────────────────────────────────
            function rankFor(accuracy) {
                if (accuracy >= 0.9) return 'Legend';
                if (accuracy >= 0.7) return 'Ace';
                if (accuracy >= 0.4) return 'Explorer';
                return 'Recruit';
            }

            // ──────────────────────────────────────
            // PAGE NAVIGATION
            // ──────────────────────────────────────
            function goToPage(pageId) {
                document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
                const target = document.getElementById(pageId);
                if (target) {
                    target.classList.add('active');
                    target.style.animation = 'none';
                    target.offsetHeight; // reflow
                    target.style.animation = '';
                }
                document.body.dataset.page = pageId;

                // Toggle rail sections to match the active page
                [railGuide, railProgress, railFinal].forEach(el => el && el.classList.remove('visible'));
                if (pageId === 'page-welcome' || pageId === 'page-userinfo') {
                    railGuide && railGuide.classList.add('visible');
                } else if (pageId === 'page-game' || pageId === 'page-levelup') {
                    railProgress && railProgress.classList.add('visible');
                } else if (pageId === 'page-final') {
                    railFinal && railFinal.classList.add('visible');
                }

                window.scrollTo({ top: 0, behavior: 'smooth' });
            }

            // ──────────────────────────────────────
            // SHUFFLE (Fisher-Yates)
            // ──────────────────────────────────────
            function shuffle(arr) {
                const a = [...arr];
                for (let i = a.length - 1; i > 0; i--) {
                    const j = Math.floor(Math.random() * (i + 1));
                    [a[i], a[j]] = [a[j], a[i]];
                }
                return a;
            }

            // Shuffle the order of questions WITHIN each level, but always
            // present Level 1 → 2 → 3 → 4 in order (increasing difficulty).
            function shuffleByLevel(arr) {
                const byLevel = {};
                arr.forEach(q => {
                    (byLevel[q.level] = byLevel[q.level] || []).push(q);
                });
                const levels = Object.keys(byLevel).map(Number).sort((a, b) => a - b);
                return levels.flatMap(lvl => shuffle(byLevel[lvl]));
            }

            // ──────────────────────────────────────
            // VALIDATE & START
            // ──────────────────────────────────────
            function validateAndStart() {
                const name = inputName.value.trim();
                const age = inputAge.value.trim();
                const country = inputCountry.dataset.selected || '';

                formError.textContent = '';

                if (!name) {
                    formError.textContent = 'Please enter your name.';
                    inputName.focus();
                    return;
                }
                if (!age || isNaN(age) || parseInt(age) < 3 || parseInt(age) > 120) {
                    formError.textContent = 'Please enter a valid age (3–120).';
                    inputAge.focus();
                    return;
                }
                if (!country) {
                    formError.textContent = 'Please pick your country from the list.';
                    inputCountry.focus();
                    return;
                }

                userName = name;
                userAge = parseInt(age);
                userCountry = country;

                score = 0;
                currentIndex = 0;
                answeredCurrent = false;
                resultsLog = [];
                lastLevelShown = 0;
                shuffledQuestions = shuffleByLevel(questions);
                totalQuestions = shuffledQuestions.length;

                gameUserTag.textContent = `${userName} · ${userAge} yrs · ${userCountry}`;
                railPlayerLine.textContent = `${userName}, ${userAge}`;
                scoreDisplay.textContent = 'Score: 0';
                progressBar.style.width = '0%';
                progressText.textContent = `Question 0 / ${totalQuestions}`;
                gameResult.textContent = '';
                gameResult.className = 'result-feedback';
                correctAnswerReveal.textContent = '';

                buildTrail();
                updateRailProgress();

                goToPage('page-game');
                loadQuestion();
            }

            // ──────────────────────────────────────
            // RAIL — quest trail dots
            // ──────────────────────────────────────
            function buildTrail() {
                if (!railTrail) return;
                railTrail.innerHTML = '';
                for (let i = 0; i < totalQuestions; i++) {
                    const d = document.createElement('div');
                    d.className = 'dot';
                    railTrail.appendChild(d);
                }
            }

            function updateRailProgress() {
                if (!railRing) return;
                const percent = totalQuestions ? Math.round((currentIndex / totalQuestions) * 100) : 0;
                const offset = RING_CIRC - (RING_CIRC * percent) / 100;
                railRing.style.strokeDashoffset = offset;
                railRingLabel.textContent = percent + '%';

                const accuracy = resultsLog.length ? (resultsLog.filter(Boolean).length / resultsLog.length) : 0;
                railRank.textContent = rankFor(accuracy);
                railScore.textContent = `${score} / ${totalQuestions}`;

                const dots = railTrail ? railTrail.children : [];
                for (let i = 0; i < dots.length; i++) {
                    dots[i].classList.remove('correct', 'wrong', 'current');
                    if (i < resultsLog.length) {
                        dots[i].classList.add(resultsLog[i] ? 'correct' : 'wrong');
                    } else if (i === currentIndex) {
                        dots[i].classList.add('current');
                    }
                }
            }

            // ──────────────────────────────────────
            // LOAD QUESTION
            // ──────────────────────────────────────
            function loadQuestion() {
                if (currentIndex >= totalQuestions) {
                    showFinalResults();
                    return;
                }

                const q = shuffledQuestions[currentIndex];

                if (q.level !== lastLevelShown) {
                    lastLevelShown = q.level;
                    showLevelUp(q.level);
                    return;
                }

                renderQuestion(q);
            }

            function showLevelUp(level) {
                const info = LEVELS[level - 1];
                levelUpTag.textContent = `Level ${level} / ${LEVELS.length}`;
                levelUpEmoji.textContent = info.emoji;
                levelUpName.textContent = info.name;
                levelUpDesc.textContent = info.desc;
                goToPage('page-levelup');
            }

            function continueAfterLevelUp() {
                goToPage('page-game');
                renderQuestion(shuffledQuestions[currentIndex]);
            }

            function renderQuestion(q) {
                answeredCurrent = false;

                gameEmoji.textContent = `${q.emoji} ${contextIconFor(q.answer)}`;
                gameEmoji.classList.remove('pulse-once');
                void gameEmoji.offsetWidth;
                gameEmoji.classList.add('pulse-once');

                const blankHTML = '<span class="blank">___</span>';
                gameSentence.innerHTML = q.text.replace('___', blankHTML);

                gameResult.textContent = '';
                gameResult.className = 'result-feedback';
                correctAnswerReveal.textContent = '';

                const questionInLevel = ((currentIndex) % 7) + 1;
                gameLevelBadge.textContent = `Level ${q.level} / ${LEVELS.length} · ${LEVELS[q.level - 1].tag}`;

                const progressPercent = Math.round((currentIndex / totalQuestions) * 100);
                progressBar.style.width = progressPercent + '%';
                progressText.textContent = `Question ${currentIndex + 1} / ${totalQuestions} (Level ${q.level}, Q${questionInLevel}/7)`;
                scoreDisplay.textContent = 'Score: ' + score;

                document.querySelectorAll('.btn-grid .btn').forEach(b => {
                    b.style.pointerEvents = 'auto';
                    b.style.opacity = '1';
                    b.classList.remove('correct-flash', 'wrong-flash');
                });

                updateRailProgress();
            }

            // ──────────────────────────────────────
            // ANSWER HANDLER
            // ──────────────────────────────────────
            function answer(choice) {
                if (answeredCurrent) return;
                if (currentIndex >= totalQuestions) return;

                answeredCurrent = true;
                const q = shuffledQuestions[currentIndex];
                const isCorrect = (choice === q.answer);
                resultsLog.push(isCorrect);

                if (isCorrect) {
                    score++;
                    gameResult.textContent = 'Correct!';
                    gameResult.className = 'result-feedback correct';
                    correctAnswerReveal.textContent = '';
                } else {
                    gameResult.textContent = 'Not quite.';
                    gameResult.className = 'result-feedback wrong';
                    correctAnswerReveal.textContent = `The correct answer was: "${q.answer.toUpperCase()}"`;
                }

                scoreDisplay.textContent = 'Score: ' + score;

                document.querySelectorAll('.btn-grid .btn').forEach(b => {
                    b.style.pointerEvents = 'none';
                    b.style.opacity = '0.6';
                    if (b.dataset.choice === q.answer) {
                        b.classList.add('correct-flash');
                    } else if (b.dataset.choice === choice) {
                        b.classList.add('wrong-flash');
                    }
                });

                currentIndex++;
                updateRailProgress();

                setTimeout(() => {
                    loadQuestion();
                }, isCorrect ? 1000 : 2400);
            }

            // ──────────────────────────────────────
            // SHOW FINAL RESULTS
            // ──────────────────────────────────────
            function showFinalResults() {
                const percent = Math.round((score / totalQuestions) * 100);
                finalScoreCircle.textContent = score + '/' + totalQuestions;
                finalUserName.textContent = `Great effort, ${userName}!`;

                let starsCount, emojiIcon, titleText, messageText;
                if (percent >= 90) {
                    starsCount = 3; emojiIcon = '🏆'; titleText = 'Outstanding!';
                    messageText = 'You really know your modals — perfect score territory!';
                } else if (percent >= 70) {
                    starsCount = 3; emojiIcon = '🌟'; titleText = 'Great Job!';
                    messageText = "You have a strong grasp of can / could / can't / couldn't!";
                } else if (percent >= 50) {
                    starsCount = 2; emojiIcon = '👍'; titleText = 'Good Work!';
                    messageText = "You're getting there — keep practicing these modals.";
                } else if (percent >= 30) {
                    starsCount = 1; emojiIcon = '📚'; titleText = 'Nice Try!';
                    messageText = "A bit more practice and you'll master these words!";
                } else {
                    starsCount = 1; emojiIcon = '💪'; titleText = 'Keep Going!';
                    messageText = "Don't give up — learning modals takes time. Try again!";
                }

                finalEmoji.textContent = emojiIcon;
                finalTitle.textContent = titleText;
                finalStars.textContent = '★'.repeat(starsCount) + '☆'.repeat(3 - starsCount);
                finalMessage.textContent = messageText;

                progressBar.style.width = '100%';
                progressText.textContent = `Completed! ${totalQuestions} questions`;

                // Rail final recap
                if (railRingFinal) {
                    const offset = RING_CIRC - (RING_CIRC * percent) / 100;
                    railRingFinal.style.strokeDashoffset = offset;
                    railRingFinalLabel.textContent = percent + '%';
                    railFinalRank.textContent = rankFor(score / totalQuestions);
                    railQuip.textContent = quips[Math.floor(Math.random() * quips.length)];
                }

                goToPage('page-final');
            }

            // ──────────────────────────────────────
            // RESTART
            // ──────────────────────────────────────
            function restartGame() {
                score = 0;
                currentIndex = 0;
                answeredCurrent = false;
                resultsLog = [];
                lastLevelShown = 0;
                shuffledQuestions = shuffleByLevel(questions);
                totalQuestions = shuffledQuestions.length;

                scoreDisplay.textContent = 'Score: 0';
                progressBar.style.width = '0%';
                progressText.textContent = `Question 0 / ${totalQuestions}`;
                gameResult.textContent = '';
                gameResult.className = 'result-feedback';
                correctAnswerReveal.textContent = '';
                gameUserTag.textContent = `${userName} · ${userAge} yrs · ${userCountry}`;
                railPlayerLine.textContent = `${userName}, ${userAge}`;

                buildTrail();
                updateRailProgress();

                goToPage('page-game');
                loadQuestion();
            }

            // ──────────────────────────────────────
            // EXPOSE TO GLOBAL SCOPE
            // ──────────────────────────────────────
            window.goToPage = goToPage;
            window.validateAndStart = validateAndStart;
            window.answer = answer;
            window.restartGame = restartGame;
            window.continueAfterLevelUp = continueAfterLevelUp;

            // ──────────────────────────────────────
            // INITIAL SETUP
            // ──────────────────────────────────────
            goToPage('page-welcome');
            shuffledQuestions = shuffleByLevel(questions);
            totalQuestions = shuffledQuestions.length;
        })();
    </script>
</body>
</html>
COMPOUND_WORD_QUEST_HTML_EOF

echo "✅ Wrote updated game to: $TARGET"
