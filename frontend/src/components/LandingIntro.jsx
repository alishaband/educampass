import React, { useState } from "react";
import {
  ArrowRight,
  ChevronRight,
} from "lucide-react";
import BrandMark from "./BrandMark";
import "./LandingIntro.css";

function FallingWord({ children, className = "", delay = 0 }) {
  return (
    <span className={`intro-falling-word ${className}`} aria-label={children}>
      {Array.from(children).map((letter, index) => (
        <span
          key={`${letter}-${index}`}
          aria-hidden="true"
          style={{ animationDelay: `${delay + index * 65}ms` }}
        >
          {letter === " " ? "\u00a0" : letter}
        </span>
      ))}
    </span>
  );
}

function FlyingPlane() {
  return (
    <>
      <svg
        className="intro-flight"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <path
            id="intro-flight-route"
            d="M 0 570 C 95 520 185 455 250 390 C 310 335 345 280 330 225 C 315 170 265 140 215 155 C 165 170 145 220 160 270 C 175 320 225 345 276 326 C 327 307 350 260 334 216 C 318 172 275 158 245 180 C 215 202 220 240 250 270 C 300 315 400 315 520 300 C 700 280 910 240 1215 68"
          />
        </defs>
        <use
          href="#intro-flight-route"
          className="intro-flight-dots"
        />
        <g className="intro-plane-runner">
          <svg x="-41" y="-29" width="82" height="58" viewBox="0 0 100 72">
            <path
              d="M 2 37 L 96 3 L 65 67 L 48 44 Z"
              fill="#fff"
              stroke="#ffe78b"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            <path d="M 2 37 L 48 44 L 62 68 L 65 67 L 60 39 L 96 3" fill="#dbeafe" />
            <path d="M 2 37 L 60 39 L 96 3 M 48 44 L 60 39" fill="none" stroke="#e9a900" strokeWidth="2.4" />
          </svg>
          <animateMotion
            dur="4.8s"
            begin="0.2s"
            repeatCount="1"
            fill="freeze"
            rotate="auto"
            calcMode="spline"
            keyTimes="0;1"
            keySplines="0.42 0 0.58 1"
          >
            <mpath href="#intro-flight-route" />
          </animateMotion>
        </g>
      </svg>
    </>
  );
}

export default function LandingIntro({ onStart }) {
  const [isLeaving, setIsLeaving] = useState(false);

  function beginNavigation(callback) {
    if (isLeaving) return;
    setIsLeaving(true);
    window.setTimeout(callback, 360);
  }

  return (
    <main className={`intro-screen ${isLeaving ? "intro-leaving" : ""}`}>
      <div className="intro-sky-art" aria-hidden="true">
        <div className="intro-stars">
          {Array.from({ length: 22 }).map((_, index) => (
            <span
              key={index}
              style={{
                left: `${(index * 47 + 7) % 97}%`,
                top: `${(index * 31 + 9) % 83}%`,
                animationDelay: `${(index % 7) * -0.6}s`,
              }}
            />
          ))}
        </div>
        <div className="intro-cloud intro-cloud-one" />
        <div className="intro-cloud intro-cloud-two" />
        <div className="intro-cloud intro-cloud-three" />
        <div className="intro-hill intro-hill-back" />
        <div className="intro-hill intro-hill-front" />
        <FlyingPlane />
      </div>

      <div className="intro-topbar">
        <button type="button" className="intro-brand" onClick={() => beginNavigation(onStart)} aria-label="EduCampus home">
          <BrandMark className="intro-brand-mark" />
          <span>EduCampus</span>
        </button>
        <button type="button" className="intro-explore" onClick={() => beginNavigation(onStart)}>
          Explore <ChevronRight size={17} />
        </button>
      </div>

      <section className="intro-center" aria-label="Welcome to EduCampus">
        <div className="intro-heading" aria-label="EduCampus">
          <FallingWord>Edu</FallingWord>
          <FallingWord className="intro-gold" delay={300}>Campus</FallingWord>
        </div>
        <div className="intro-underline" aria-hidden="true" />
        <p className="intro-tagline">
          {["Dream", "Learn", "Explore", "Grow"].map((word, index) => (
            <React.Fragment key={word}>
              {index > 0 && <span className="intro-tag-dot" aria-hidden="true">•</span>}
              <span className="intro-tag-word" style={{ animationDelay: `${1050 + index * 170}ms` }}>
                {word}
              </span>
            </React.Fragment>
          ))}
        </p>
        <p className="intro-caption">Your next big adventure is waiting.</p>
        <button type="button" className="intro-start" onClick={() => beginNavigation(onStart)}>
          Get Started <ArrowRight size={20} />
        </button>
      </section>

    </main>
  );
}
