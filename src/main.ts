import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initSequence } from "./sequence";
import { applyBeats } from "./beats";
import { initReveals } from "./reveal";
import { initEtapas } from "./etapas";
import { initTopo, initPilula, initAncoras } from "./topo";
import "./styles.css";
import "./abertura.css";

gsap.registerPlugin(ScrollTrigger);

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = matchMedia("(max-width: 768px)").matches;
const FRAMES = 160; // igual ao total usado no script de extração

const hero = document.querySelector<HTMLElement>("#hero")!;
const pilula = document.querySelector<HTMLElement>("#topo")!;
const trilho = pilula.querySelector<HTMLElement>(".topo__trilho")!;
const barra = hero.querySelector<HTMLElement>(".hero__progresso span");
const beats = [...hero.querySelectorAll<HTMLElement>(".beat")];

document.querySelectorAll<HTMLElement>("[data-ano]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});

let lenis: ReturnType<typeof initTopo> | undefined;

if (reduce) {
  hero.classList.add("hero--estatico");
} else {
  const seq = initSequence({
    canvas: hero.querySelector("canvas")!,
    section: hero,
    frameCount: FRAMES,
    focusX: mobile ? 0.5 : 0.62,
    manual: mobile,
    maxDecodificados: mobile ? 16 : 24,
    src: (i) => `/frames/${mobile ? "celular" : "desktop"}/${String(i + 1).padStart(4, "0")}.webp`,
    onFirstFrame: () => hero.classList.add("is-ready"),
    onProgress: (p) => {
      applyBeats(p, beats);
      hero.classList.toggle("is-rolando", p > 0.03);
      hero.classList.toggle("is-direita", p > 0.43 && p < 0.87);
      if (barra) barra.style.transform = `scaleX(${p})`;
    },
  });
  applyBeats(0, beats);

  // usado pelos testes para conferir que a memória fica limitada
  const w = window as unknown as { __quadros?: () => number; __carregadas?: boolean };
  w.__quadros = seq.decodificados;
  seq.load().then(() => (w.__carregadas = true));

  lenis = initTopo({
    abertura: document.querySelector<HTMLElement>("#inicio")!,
    hero,
    mobile,
    setProgress: seq.setProgress,
    rotuloFinal: "Conhecer a avaliação",
    depois: "#sobre",
  });
}

initPilula(pilula, trilho, hero, reduce);
initAncoras(pilula, lenis);
initReveals(reduce);
initEtapas(reduce);
document.fonts.ready.then(() => ScrollTrigger.refresh());
