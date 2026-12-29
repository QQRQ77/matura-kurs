import type { EtapProwadzony, Krok, Lekcja, PytanieKoncowe, Sekcja, Wzor, Zadanie, ZadanieOtwarte } from "@/lib/typy";
import type { EtapWidok, PoleOdpowiedzi } from "./Prowadzone";
import Md from "./Md";
import Pomoce from "./PokazRysunek";
import Quiz from "./Quiz";
import ZapytajAI from "./ZapytajAI";
import Zapamietaj from "./Zapamietaj";
import Szkic, { SzkicPytania } from "./Szkic";
import TabelaTryg from "./TabelaTryg";
import TablicaTryg from "./TablicaTryg";
import { WIDZETY } from "./widzety";
import { DwieOdpowiedzi, Liczbowe, Otwarte, PrawdaFalsz, Zamkniete } from "./zadania";
import { idPowtorki } from "@/lib/idPowtorki";
import { KropkaOpanowania, PasekOpanowania } from "./powtorki/Opanowanie";
import { doOpanowania, lekcjaPoId } from "@/lib/kurs";

/** Odnośnik z lekcji ścieżki maturalnej do teorii w pełnej lekcji działu (pokazuje się tylko, gdy ta lekcja istnieje). */
function OdnosnikTeorii({ odn }: { odn: NonNullable<Sekcja["fullLesson"]> }) {
  const l = lekcjaPoId(odn.id);
  if (!l) return null;
  return (
    <a href={`${l.href}${odn.anchor ? `#${odn.anchor}` : ""}`}
      className="my-4 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-900 no-underline hover:bg-emerald-100">
      <span aria-hidden className="text-lg">📖</span>
      <span>Nie pamiętasz teorii? <b>{odn.label ?? l.lekcja.title}</b> w pełnej lekcji „{l.lekcja.title}” →</span>
    </a>
  );
}

/** Czy w treści (zadania, przykładu, rozwiązania) występują funkcje trygonometryczne albo kąty w stopniach. */
export const TRYG = /\\(sin|cos)\b|\\operatorname\{tg\}|\btg\b|sinus|cosinus|tangens|\^\\\\circ|\^\{\\\\circ\}|kąt (nachylenia|rozwarcia)/;
export const maTryg = (o: unknown) => TRYG.test(JSON.stringify(o));
export const przyciskTryg = <TablicaTryg tabela={<TabelaTryg />} />;

/** Krok rozwiązania: wyjaśnienie (co i dlaczego) nad rachunkiem. */
export function KrokWidok({ krok }: { krok: Krok }) {
  if (typeof krok === "string") return <Md inline>{krok}</Md>;
  return (
    <div>
      <div data-pole="explain" className="text-slate-700"><Md inline>{krok.explain}</Md></div>
      <div data-pole="work" className="mt-1 rounded-md bg-white/70 px-3 py-1.5"><Md inline>{krok.work}</Md></div>
    </div>
  );
}

/** Lista wzorów z katalogu lekcji, wskazanych kluczami w przykładzie lub zadaniu. */
export function ListaWzorow({ klucze, katalog }: { klucze?: string[]; katalog?: Record<string, Wzor> }) {
  if (!klucze?.length) return null;
  return (
    <ul className="space-y-2" style={{ listStyle: "none", paddingLeft: 0 }}>
      {klucze.map((k) => {
        const w = katalog?.[k];
        if (!w) throw new Error(`Brak wzoru "${k}" w katalogu formulas lekcji`);
        return (
          <li key={k} data-pole={`formulas.${k}`} className="rounded-md bg-white px-3 py-2">
            <div className="text-sm font-semibold text-slate-700"><Md inline>{w.name}</Md></div>
            <div className="overflow-x-auto py-1"><Md inline>{`$\\displaystyle ${w.tex}$`}</Md></div>
            {w.note && <div className="text-sm text-slate-600"><Md inline>{w.note}</Md></div>}
          </li>
        );
      })}
    </ul>
  );
}

/** Pole odpowiedzi (liczba albo wybór ABCD) z JSON-a zamienione na gotowe węzły (KaTeX, rysunki). */
export function poleOdpowiedzi(e: EtapProwadzony | PytanieKoncowe): PoleOdpowiedzi {
  if (e.kind === "numeric")
    return { rodzaj: "liczba", poprawna: e.answer, tolerancja: e.tolerance, przed: e.prefix && <Md inline>{e.prefix}</Md>, po: e.suffix && <Md inline>{e.suffix}</Md> };
  return {
    rodzaj: "wybor",
    poprawna: e.answer,
    obrazki: e.options.some((o) => "sketch" in o),
    opcje: e.options.map((o, j) => ("sketch" in o ? <Szkic key={j} szkic={o.sketch} /> : <Md inline key={j}>{o.text}</Md>)),
  };
}

/** Etap rozwiązania prowadzonego. */
function etapWidok(e: EtapProwadzony, rozwiazanie: Krok[]): EtapWidok {
  return {
    ...poleOdpowiedzi(e),
    pytanie: <Md inline>{e.question}</Md>,
    wyjasnienie: <Md inline>{e.explain}</Md>,
    krok: e.step !== undefined && rozwiazanie[e.step] ? <KrokWidok krok={rozwiazanie[e.step]} /> : undefined,
  };
}

/** Treść zadania: wspólny wstęp (jeśli jest), polecenie i rysunek należący do treści. */
export function TrescZadania({ z, bezWstepu = false }: { z: Zadanie; bezWstepu?: boolean }) {
  return (
    <>
      {!bezWstepu && z.stem && <div data-pole="stem"><Md>{z.stem}</Md></div>}
      {!bezWstepu && z.stemFigure && <div data-pole="stemFigure" className="my-3"><Szkic szkic={z.stemFigure} /></div>}
      <Md>{z.problem}</Md>
      {z.figure && <div data-pole="figure" className="my-3"><Szkic szkic={z.figure} /></div>}
    </>
  );
}

/** Treść zadania otwartego (z lekcji, sprawdzianu i powtórek) w postaci gotowej dla komponentu Otwarte. */
export function trescOtwartego(z: ZadanieOtwarte) {
  const etapy = z.guided ?? [];
  const punktyKroku = z.solution.map(() => 0);
  z.scoring.forEach((s, i) => { punktyKroku[s.step] += s.points - (z.scoring[i - 1]?.points ?? 0); });
  return {
    tresc: <TrescZadania z={z} />,
    // Bez pola final pytanie ostatniego etapu pomijamy: mogłoby podpowiadać sposób („Oblicz 65% z 120”).
    wynik: z.final
      ? z.final.map((f) => {
          const e = typeof f === "number" ? etapy[f] : f;
          return { ...poleOdpowiedzi(e), pytanie: <Md inline>{e.question}</Md> };
        })
      : etapy.slice(-1).map((e) => ({ ...poleOdpowiedzi(e) })),
    etapy: etapy.map((e) => etapWidok(e, z.solution)),
    kroki: z.solution.map((k, i) => ({ tresc: <KrokWidok krok={k} />, punkty: punktyKroku[i] })),
    odpowiedz: <Md inline>{z.answer}</Md>,
    kryteria: z.scoring.map((s) => ({ punkty: s.points, opis: <Md inline>{s.criterion}</Md> })),
  };
}

/** Zadanie z lekcji („Sprawdź się”); z `lekcjaId` wynik trafia do powtórek. */
export function ZadanieWidok({ z, numer, katalog, lekcjaId, etykieta }: { z: Zadanie; numer: number; katalog?: Record<string, Wzor>; lekcjaId?: string; etykieta?: string }) {
  const meta = {
    numer,
    etykieta,
    idPowtorki: lekcjaId ? idPowtorki(lekcjaId, "z", z.id) : undefined,
    punkty: z.points,
    trudnosc: z.difficulty,
    uwaga: z.note && <Md inline>{z.note}</Md>,
    pomoc: maTryg(z) ? przyciskTryg : undefined,
    rysunek: z.sketch && <Szkic szkic={z.sketch} />,
    wzory: z.formulas?.length ? <ListaWzorow klucze={z.formulas} katalog={katalog} /> : undefined,
  };
  const tresc = <TrescZadania z={z} />;
  switch (z.type) {
    case "closed":
      return (
        <Zamkniete {...meta} tresc={tresc} poprawna={z.answer} wyjasnienie={<Md>{z.explanation}</Md>}
          opcje={Object.fromEntries(Object.entries(z.options).map(([k, v]) => {
            const rys = z.optionSketches?.[k as "A" | "B" | "C" | "D"];
            return [k, rys ? <span key={k} className="block w-full"><Szkic szkic={rys} />{v && <Md inline>{v}</Md>}</span> : <Md inline key={k}>{v}</Md>];
          }))} />
      );
    case "numeric":
      return (
        <Liczbowe {...meta} tresc={tresc} odpowiedz={z.answer} tolerancja={z.tolerance} wyjasnienie={<Md>{z.explanation}</Md>}
          odpowiedzTex={<Md inline>{z.answerLatex ?? String(z.answer)}</Md>} />
      );
    case "truefalse":
      return (
        <PrawdaFalsz {...meta} tresc={tresc} wyjasnienie={<Md>{z.explanation}</Md>}
          zdania={z.statements.map((s, i) => ({ tresc: <Md inline key={i}>{s.text}</Md>, prawda: s.answer }))} />
      );
    case "multi":
      return (
        <DwieOdpowiedzi {...meta} tresc={tresc} poprawne={z.answers} wyjasnienie={<Md>{z.explanation}</Md>}
          opcje={Object.fromEntries(Object.entries(z.options).map(([k, v]) => [k, <Md inline key={k}>{v}</Md>]))} />
      );
    case "extended":
      return (
        <Otwarte {...meta} {...trescOtwartego(z)} />
      );
  }
}

function Rysunki({ s }: { s: Sekcja }) {
  return s.figures?.map((f, i) => (
    <figure key={f.src} data-pole={`figures[${i}]`} className="my-6 rounded-xl border border-slate-200 bg-white p-4">
      {/* eslint-disable-next-line @next/next/no-img-element -- rysunki SVG, optymalizacja niepotrzebna */}
      <img src={f.src} alt={f.alt} className="mx-auto w-full max-w-2xl" />
      {f.caption && <figcaption className="mt-2 text-center text-sm text-slate-600"><Md inline>{f.caption}</Md></figcaption>}
    </figure>
  ));
}

const H2 = ({ children, odstep = "mt-12", pole }: { children: React.ReactNode; odstep?: string; pole?: string }) => (
  <h2 data-pole={pole} className={`${odstep} mb-4 text-2xl font-bold`}>{children}</h2>
);

export default function LekcjaWidok({ lekcja }: { lekcja: Lekcja }) {
  const sumaPkt = lekcja.exercises.reduce((s, z) => s + z.points, 0);
  return (
    <div className="tresc">
      {(lekcja.goals?.length || lekcja.examContext) && (
        <div className="mt-6 rounded-xl bg-indigo-50 p-5">
          {lekcja.goals && (
            <>
              <p className="font-semibold">Po tej lekcji:</p>
              <ul className="mt-2 list-disc space-y-1 pl-6">{lekcja.goals.map((g, i) => <li key={i} data-pole={`goals[${i}]`}><Md inline>{g}</Md></li>)}</ul>
            </>
          )}
          {lekcja.examContext && <p data-pole="examContext" className="mt-3 text-sm text-indigo-900"><b>Na maturze:</b> <Md inline>{lekcja.examContext}</Md></p>}
          {lekcja.ckeRequirements && (
            <details className="mt-3 text-sm">
              <summary className="cursor-pointer font-medium">Wymagania z podstawy programowej</summary>
              <ul className="mt-2 list-disc pl-6">{lekcja.ckeRequirements.map((r, i) => <li key={i} data-pole={`ckeRequirements[${i}]`}><Md inline>{r}</Md></li>)}</ul>
            </details>
          )}
        </div>
      )}

      {lekcja.fullLessons && lekcja.fullLessons.some((id) => lekcjaPoId(id)) && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <p><b>Ta lekcja uczy rozwiązywania zadań maturalnych.</b> Teorię od podstaw znajdziesz w pełnej lekcji:</p>
          <ul className="mt-1 list-disc pl-6">
            {lekcja.fullLessons.map(lekcjaPoId).filter((x) => x !== undefined).map((l) => (
              <li key={l.lekcja.id}><a href={l.href} className="font-semibold text-emerald-800 hover:underline">{l.lekcja.title}</a> (dział: {l.modul.tytul})</li>
            ))}
          </ul>
        </div>
      )}

      <nav aria-label="Plan lekcji" className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
        <p className="font-semibold">Plan lekcji</p>
        <PasekOpanowania lekcje={doOpanowania([lekcja])} className="mt-2" />
        <ol className="mt-2 space-y-1">
          {lekcja.sections.map((s, i) => (
            <li key={s.id} className="flex flex-wrap items-baseline gap-x-2">
              <span className="w-20 shrink-0 text-sm text-slate-500">
                {s.quiz ? <KropkaOpanowania ids={s.quiz.map((q) => idPowtorki(lekcja.id, "q", q.id))} /> : <span className="inline-block w-2.5" />} Część {i + 1}
              </span>
              <a href={`#${s.id}`} className="text-indigo-700 hover:underline">{s.title}</a>
              {s.quiz && <span className="text-xs text-violet-700">+ quiz ({s.quiz.length} pyt.)</span>}
            </li>
          ))}
          {lekcja.examples.length > 0 && (
            <li className="flex gap-x-2"><span className="w-20 shrink-0" /><a href="#przyklady" className="text-indigo-700 hover:underline">Przykłady krok po kroku</a></li>
          )}
          {lekcja.exercises.length > 0 && (
            <li className="flex gap-x-2">
              <span className="w-20 shrink-0"><KropkaOpanowania ids={lekcja.exercises.map((z) => idPowtorki(lekcja.id, "z", z.id))} /></span>
              <a href="#zadania" className="text-indigo-700 hover:underline">Sprawdź się: zadania maturalne</a>
            </li>
          )}
        </ol>
      </nav>

      {lekcja.sections.map((s, nr) => (
        <section key={s.id} id={s.id} data-m={`${lekcja.id}#s:${s.id}`} className="mt-12 scroll-mt-4 border-t-2 border-slate-200 pt-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Część {nr + 1} z {lekcja.sections.length}</p>
          {s.figuresPlacement === "top" && <div className="mt-4"><Rysunki s={s} /></div>}
          <H2 odstep={s.figuresPlacement === "top" ? "mt-6" : "mt-1"} pole="title">{s.title}</H2>
          {s.table && (
            <div data-pole="table" className="my-4 overflow-x-auto">
              <table className="w-full border-collapse bg-white text-left">
                <thead><tr>{s.table.headers.map((h, i) => <th key={i} data-pole={`headers[${i}]`} className="border border-slate-300 bg-slate-100 px-3 py-2">{h}</th>)}</tr></thead>
                <tbody>
                  {s.table.rows.map((r, i) => (
                    <tr key={i}>{r.map((c, j) => <td key={j} data-pole={`rows[${i}][${j}]`} className="border border-slate-300 px-3 py-2 align-top"><Md inline>{c}</Md></td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {s.body && <div data-pole="body" className="contents"><Md>{s.body}</Md></div>}
          {s.fullLesson && <OdnosnikTeorii odn={s.fullLesson} />}
          {s.list && <ul>{s.list.map((x, i) => <li key={i} data-pole={`list[${i}]`}><Md inline>{x}</Md></li>)}</ul>}
          {s.figuresPlacement !== "top" && <Rysunki s={s} />}
          {[s.widget, ...(s.widgets ?? [])].map((nazwa) => {
            const W = nazwa ? WIDZETY[nazwa] : undefined;
            return W && <div key={nazwa} data-pole={`widget:${nazwa}`} className="contents"><W /></div>;
          })}
          {s.remember && s.remember.length > 0 && <Zapamietaj punkty={s.remember} />}
          {s.aiPrompts && s.aiPrompts.length > 0 && <ZapytajAI prompty={s.aiPrompts} />}
          {s.quiz && (
            <Quiz czesc={nr + 1} pomoc={maTryg(s.quiz) ? przyciskTryg : undefined}
              pytania={s.quiz.map((q) => ({
                tresc: <Md inline>{q.question}</Md>,
                rysunek: q.sketch && <SzkicPytania szkic={q.sketch} />,
                opcje: q.options.map((o, j) => <Md inline key={j}>{o}</Md>),
                poprawna: q.answer,
                wyjasnienie: <Md inline>{q.explanation}</Md>,
                idPowtorki: idPowtorki(lekcja.id, "q", q.id),
              }))} />
          )}
        </section>
      ))}

      {lekcja.examples.length > 0 && <div id="przyklady" className="scroll-mt-4 border-t-2 border-slate-200 pt-2 mt-12"><H2 odstep="mt-6">Przykłady krok po kroku</H2></div>}
      {lekcja.examples.map((p) => (
        <div key={p.id} data-m={`${lekcja.id}#p:${p.id}`} className="my-4 rounded-lg border-l-4 border-amber-400 bg-amber-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p data-pole="title" className="font-semibold">{p.title}</p>
            {maTryg(p) && przyciskTryg}
          </div>
          <div data-pole="problem" className="contents"><Md>{p.problem}</Md></div>
          <Pomoce rysunek={p.sketch && <Szkic szkic={p.sketch} />}
            wzory={p.formulas?.length ? <ListaWzorow klucze={p.formulas} katalog={lekcja.formulas} /> : undefined} />
          <details className="mt-2">
            <summary className="cursor-pointer text-sm font-medium text-amber-800">Pokaż rozwiązanie</summary>
            <ol className="mt-2 space-y-3">{p.steps.map((k, i) => <li key={i} data-pole={`steps[${i}]`}><KrokWidok krok={k} /></li>)}</ol>
            <p data-pole="answer" className="font-semibold">Odpowiedź: <Md inline>{p.answer}</Md></p>
          </details>
        </div>
      ))}

      {lekcja.exercises.length > 0 && (
        <>
          <div id="zadania" className="scroll-mt-4"><H2>Sprawdź się</H2></div>
          <p className="text-slate-600">{lekcja.exercises.length} zadań, łącznie {sumaPkt} pkt.</p>
          {lekcja.exercises.map((z, i) => <ZadanieWidok key={z.id} z={z} numer={i + 1} katalog={lekcja.formulas} lekcjaId={lekcja.id} />)}
        </>
      )}
    </div>
  );
}
