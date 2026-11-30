# Genererar css/tokens.css: flytande mått från mobil (407 px) till desktop (1440 px).
# Under 407 px skalas mobilmåtten proportionellt. Kör: python3 tools/tokens.py > css/tokens.css
#
# Varje rad: (namn, mobilvärde, desktopvärde) i px enligt Figma
# (Ready Design: frame "Mobile" 407 px och frame "Desc" 1440 px).
T = [
    # Header
    ("header-h", 66, 67),
    ("nav-fs", 14, 15),
    ("nav-pt", 28, 11.5),
    ("nav-gap", 0, 98),
    ("nav-item-w", 0, 150),
    ("gutter", 24, 136),

    # Hero
    ("hero-h", 814, 871),
    ("hero-pt", 236, 0),
    ("hero-pb", 0, 31),
    ("hero-title-fs", 26, 64),
    ("hero-title-w", 208, 661),
    ("hero-lines-w", 260, 650),
    ("hero-lines-h", 16, 44),
    ("hero-line-w", 54, 150),
    ("hero-line-y", 0, 15),
    ("hero-line-t", 1, 2),
    ("cta-w", 179.28, 249),
    ("cta-h", 32.4, 45),
    ("cta-fs", 17.28, 24),
    ("cta-border", 1.389, 0),
    ("hero-video-top", 0, -33),
    ("hero-video-h", 814, 904),
]


def f(x):
    return ("%.4f" % x).rstrip("0").rstrip(".")


out = [":root {"]
small = ["@media (max-width: 406.98px) {", "  :root {"]
for n, m, d in T:
    if m == d:
        out.append(f"  --{n}: {f(m)}px;")
    else:
        slope = (d - m) / (1440 - 407)
        b = slope * 100
        a = m - slope * 407
        lo, hi = min(m, d), max(m, d)
        if b >= 0:
            out.append(f"  --{n}: clamp({f(lo)}px, {f(b)}vw {'+' if a >= 0 else '-'} {f(abs(a))}px, {f(hi)}px);")
        else:
            out.append(f"  --{n}: clamp({f(lo)}px, {f(a)}px - {f(abs(b))}vw, {f(hi)}px);")
    small.append(f"    --{n}: {f(m / 4.07)}vw;")
out.append("}")
small += ["  }", "}"]
print("\n".join(out))
print()
print("\n".join(small))
