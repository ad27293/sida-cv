# Genererar css/tokens.css: flytande mått från mobil (407 px) till desktop (1440 px).
# Under 407 px skalas mobilmåtten proportionellt. Kör: python3 tools/tokens.py > css/tokens.css
import sys
T = [
 # namn, mobil, desktop
 ("gutter",24,115),
 ("fs-logo",20,30),("fs-nav",14,15),("fs-cta",18,30),("fs-h2",28,60),
 ("fs-lead",16,30),("fs-project",14,30),("fs-body",14,25),("fs-small",14,20),
 ("header-pt",24,46),("header-pb",20.5,9.5),("nav-row-gap",16,16),("nav-mt",0,14),
 ("hero-h",816,771),("cta-w",220,325.2),("cta-h",56,59.25),("cta-bottom",107,72.1),
 ("works-mt",188,224.7),("works-title-mt",33,133.26),("works-title-gap",10,13.3),
 ("card-h",219,533.8),("card-gap",7,43.38),
 ("shade-w",17,71.9),("shade-h",184,476.48),("shade-top",18,28.66),
 ("arrow-size",44,44),("arrow-inset",16.82,16.82),
 ("spec-mt",255,349.36),("spec-h",911,885.48),("spec-x",18,7),("spec-line-top",41,90.56),
 ("line-w",1.5,2),
 ("about-mt",205,232.94),("about-x",28,115.18),("about-img-mt",19,60.15),
 ("about-img-x",1,115),("about-img-xr",0,115),("about-img-h",423,579),
 ("contact-mt",114,195),("contact-pt",38,47),("contact-pb",37,47.4),
 ("contact-lead-mt",29,53),("contact-lead-w",319,700),("contact-line-mt",72,132),
 ("row-pt",12,15.5),("row-gap-1",234,599.7),("socials-gap",16,51.9),("row-gap-2",234,389.5),
 ("lang-pt",12,14.6),
]
def f(x): return ("%.4f"%x).rstrip("0").rstrip(".")
out=[":root {"]
small=["@media (max-width: 406.98px) {","  :root {"]
for n,m,d in T:
    if m==d:
        out.append(f"  --{n}: {f(m)}px;")
    else:
        slope=(d-m)/(1440-407)          # px per px
        b=slope*100                     # vw
        a=m-slope*407                   # px
        lo,hi=min(m,d),max(m,d)
        sign="+" if a>=0 else "-"
        out.append(f"  --{n}: clamp({f(lo)}px, {f(b)}vw {'+' if a>=0 else '-'} {f(abs(a))}px, {f(hi)}px);" if b>=0 else
                   f"  --{n}: clamp({f(lo)}px, {f(a)}px - {f(abs(b))}vw, {f(hi)}px);")
    small.append(f"    --{n}: {f(m/4.07)}vw;")
out.append("}")
small+= ["  }","}"]
print("\n".join(out)); print(); print("\n".join(small))
