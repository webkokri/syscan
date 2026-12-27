import { useId } from "react";

// Infinity ribbon mark in the site's reds: the outline traces itself, then the ribbon fills (timing in index.css).
const ribbon = "M425 182L366 264C336 238 310 210 273 210C226 210 192 250 192 303C192 357 228 398 273 398C315 398 340 375 365 341L455 216C512 135 570 90 645 90C750 90 832 188 832 299C832 418 745 510 645 510C580 510 530 470 484 421L543 343C575 372 605 401 642 401C692 401 729 356 729 303C729 251 690 208 640 208C605 208 570 237 548 267L455 394C395 476 345 510 273 510C172 510 91 412 91 300C91 191 172 104 273 104C340 104 390 140 425 182Z";
// Centre line of the ribbon, from one open end to the other: the path the light and spark travel.
const flow = "M396 223C355 185 318 157 273 157C194 157 141 225 141 302C141 385 200 454 273 454C335 454 370 420 410 368L500 245C545 185 590 149 645 149C722 149 780 218 780 300C780 385 720 456 645 456C590 456 550 420 513 382";
// Darker folds that give the ribbon its twist; clipped to the outline.
const leftFold = "M91 300C100 385 155 430 220 430C268 430 308 408 335 380C316 384 296 388 273 388C228 388 192 357 192 303C165 328 122 332 91 300Z";
const rightFold = "M548 267C585 215 632 186 690 186C770 188 830 255 832 325C815 395 768 434 710 434C662 434 625 416 598 385C612 395 626 401 642 401C692 401 729 356 729 303C729 251 690 208 640 208C605 208 570 237 548 267Z";
export default function Logo() {
  const id = useId();
  return (
    <span className="flex items-center gap-3" role="img" aria-label="SysCan">
      <svg viewBox="84 82 756 436" className="mark h-9 w-auto shrink-0 overflow-visible" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="91" y1="200" x2="832" y2="420">
            <stop offset="0" stopColor="#c9070f" />
            <stop offset=".3" stopColor="#ff4a4e" />
            <stop offset=".62" stopColor="#e50914" />
            <stop offset="1" stopColor="#7a040b" />
          </linearGradient>
          <clipPath id={`${id}c`}><path d={ribbon} /></clipPath>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".75" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g className="mark-fill">
          <path d={ribbon} fill={`url(#${id}g)`} />
          <g clipPath={`url(#${id}c)`} fill="#2a0003">
            <path d={leftFold} opacity=".34" />
            <path d={rightFold} opacity=".5" />
          </g>
          <g clipPath={`url(#${id}c)`} strokeLinecap="round">
            <path d={flow} pathLength={100} stroke="#ff9a9d" strokeWidth="80" className="mark-flow" opacity=".45" />
            <path d={flow} pathLength={100} stroke="#fff" strokeWidth="26" className="mark-flow" />
            <rect x="-40" y="-20" width="190" height="640" fill={`url(#${id}s)`} className="mark-shine" />
          </g>
          <circle r="15" fill="#fff" className="mark-spark" style={{ offsetPath: `path("${flow}")` }} />
        </g>
        <path d={ribbon} pathLength={100} stroke="var(--color-ember)" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" className="print mark-trace" />
      </svg>
      {/* Wordmark: letters rise in one after another, in step with the mark's 15s cycle. */}
      <span className="font-display text-[1.7rem] font-extrabold leading-none tracking-[-0.025em] whitespace-nowrap" aria-hidden="true">
        {[..."SysCan"].map((ch, i) => (
          <span key={i} className={`word-letter ${i < 3 ? "text-fg" : "text-red"}`} style={{ animationDelay: `${i * 0.22}s` }}>{ch}</span>
        ))}
      </span>
    </span>
  );
}
