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

    # About
    ("about-pt", 40, 44),
    ("about-pb", 56, 79),
    ("about-px", 24, 136),
    ("about-gap", 36, 73),
    ("portrait-w", 116, 186),
    ("portrait-h", 108, 173),
    ("portrait-r", 9.677, 12),
    ("about-fs", 15, 24),
    ("cv-pt", 0, 40),
    ("cv-py", 16, 24),
    ("cv-gap", 12, 24),
    ("cv-label-w", 110, 280),
    ("cv-label-fs", 13, 25),
    ("cv-value-fs", 13, 25),
    ("cv-sub-fs", 12, 20),
    ("logo-size", 32, 40),
    ("logo-r", 7.2, 9),
    ("tool-size", 36, 48),
    ("tool-r", 8.1, 10.8),
    ("tool-gap", 20, 28),
    ("tool-fs", 11, 14),

    # About me (namnet)
    ("band-gap", 12, 16),
    ("band-pb", 10, 12),
    ("band-label-fs", 11, 20),
    ("band-name-fs", 30, 110),

    # Contact
    ("contact-pt", 15, 21),
    ("contact-pb", 28, 64),
    ("contact-px", 24, 136),
    ("contact-gap", 60, 138),
    ("contact-head-gap", 35, 46),
    ("contact-title-fs", 51, 128),
    ("contact-lead-fs", 14, 30),
    ("contact-rows-gap", 20, 64),
    ("contact-row-pt", 12, 15),
    ("contact-fs", 13, 25),
    ("contact-icon", 13, 24),
    ("contact-icon-gap", 6, 12),
    ("contact-socials-gap", 16, 59),
    ("contact-lang-fs", 12, 20),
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
