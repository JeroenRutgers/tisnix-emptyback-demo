
import React, { useMemo, useState, useEffect } from "react";
import { QRCode } from "qrcode.react";

export default function Home() {
  return <TisNixEmptyBackDemo />;
}

// --- Minimal, single-file demo for an AI-gestuurde EmptyBack-marktplaats ---
// Standalone demo UI (geen backend nodig). Gebruik als live showcase via Vercel.

function TisNixEmptyBackDemo() {
  const [tab, setTab] = useState("matches"); // "offer", "search", "matches"

  // Demo data (kan je aanpassen voor je pitch)
  const [offers, setOffers] = useState([
    {
      id: "OFR-1001",
      company: "Koeriersbedrijf Noord",
      from: "Amsterdam",
      to: "Rotterdam",
      date: "2025-10-22",
      time: "17:00",
      capacity: "4 pallets / 1000 kg",
      notes: "Retourrit na havenlevering",
      tags: ["maritiem", "bouw", "light-freight"],
    },
    {
      id: "OFR-1002",
      company: "Delta Logistics BV",
      from: "Antwerpen",
      to: "Den Haag",
      date: "2025-10-21",
      time: "15:30",
      capacity: "8 pallets / 1800 kg",
      notes: "Ruimte in koelwagen (droog mogelijk)",
      tags: ["koel", "food", "benelux"],
    },
  ]);

  const [searches, setSearches] = useState([
    {
      id: "SRCH-9001",
      requester: "StoneWorks NL",
      from: "Zaandam",
      to: "Rotterdam",
      date: "2025-10-22",
      time: "16:00-18:00",
      load: "4 pallets tegels / 900 kg",
      desc: "Keramische tegels op europallets, niet-breekbaar",
      tags: ["bouw", "light-freight"],
    },
  ]);

  // Form states
  const [offerForm, setOfferForm] = useState({
    company: "",
    from: "",
    to: "",
    date: "",
    time: "",
    capacity: "",
    notes: "",
  });

  const [searchForm, setSearchForm] = useState({
    requester: "",
    from: "",
    to: "",
    date: "",
    time: "",
    load: "",
    desc: "",
  });

  const computeScore = (offer, search) => {
    let score = 0;
    const norm = (s) => (s || "").trim().toLowerCase();
    if (norm(offer.from) === norm(search.from)) score += 40;
    if (norm(offer.to) === norm(search.to)) score += 40;

    // datum-nabijheid (±1 dag ≈ 10 punten)
    if (offer.date && search.date) {
      const d1 = new Date(offer.date).getTime();
      const d2 = new Date(search.date).getTime();
      const days = Math.abs(d1 - d2) / (1000 * 60 * 60 * 24);
      score += Math.max(0, 10 - Math.min(10, Math.round(days)));
    }

    // simpele "semantische" tag-overlap (5 punten per overlap)
    const ot = offer.tags || [];
    const st = search.tags || [];
    const overlap = ot.filter((t) => st.includes(t)).length;
    score += overlap * 5;

    return Math.min(100, score);
  };

  const matches = useMemo(() => {
    const out = [];
    for (const o of offers) {
      for (const s of searches) {
        out.push({ offer: o, search: s, score: computeScore(o, s) });
      }
    }
    return out.sort((a, b) => b.score - a.score);
  }, [offers, searches]);

  // QR-modal
  const [qrOpen, setQrOpen] = useState(false);
  const [href, setHref] = useState("https://demo.tisnix.app/emptyback");
  useEffect(() => {
    if (typeof window !== "undefined") setHref(window.location.href);
  }, []);

  const addOffer = () => {
    if (!offerForm.from || !offerForm.to || !offerForm.date) return;
    setOffers((prev) => [
      {
        id: `OFR-${Math.floor(1000 + Math.random() * 9000)}`,
        company: offerForm.company || "(Mijn bedrijf)",
        from: offerForm.from,
        to: offerForm.to,
        date: offerForm.date,
        time: offerForm.time || "",
        capacity: offerForm.capacity || "",
        notes: offerForm.notes || "",
        tags: inferTagsFromText(`${offerForm.notes} ${offerForm.capacity}`),
      },
      ...prev,
    ]);
    setOfferForm({ company: "", from: "", to: "", date: "", time: "", capacity: "", notes: "" });
    setTab("matches");
  };

  const addSearch = () => {
    if (!searchForm.from || !searchForm.to || !searchForm.date) return;
    setSearches((prev) => [
      {
        id: `SRCH-${Math.floor(9000 + Math.random() * 9000)}`,
        requester: searchForm.requester || "(Mijn bedrijf)",
        from: searchForm.from,
        to: searchForm.to,
        date: searchForm.date,
        time: searchForm.time || "",
        load: searchForm.load || "",
        desc: searchForm.desc || "",
        tags: inferTagsFromText(`${searchForm.desc} ${searchForm.load}`),
      },
      ...prev,
    ]);
    setSearchForm({ requester: "", from: "", to: "", date: "", time: "", load: "", desc: "" });
    setTab("matches");
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <svg viewBox="0 0 120 32" className="h-7" aria-label="TisNix logo">
                <text x="0" y="22" fontFamily="Inter, system-ui, sans-serif" fontWeight="700" fontSize="20" fill="#EA580C">TisNix</text>
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-tight">TisNix – EmptyBack (Demo)</h1>
              <p className="text-xs text-gray-500 -mt-0.5">AI-gestuurde marktplaats voor restruimte</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setQrOpen(true)} className="px-3 py-2 rounded-xl border border-orange-200 hover:bg-orange-50 text-sm text-orange-700">Deel via QR</button>
            <a href="#" className="px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm">Start demo</a>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-5xl mx-auto px-4 pt-4">
        <div className="inline-flex rounded-2xl bg-white border border-orange-200 overflow-hidden">
          <TabButton label="Matches (AI)" active={tab === "matches"} onClick={() => setTab("matches")} />
          <TabButton label="Ik heb ruimte" active={tab === "offer"} onClick={() => setTab("offer")} />
          <TabButton label="Ik zoek ruimte" active={tab === "search"} onClick={() => setTab("search")} />
        </div>
      </div>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {tab === "matches" && <MatchesView matches={matches} />}
        {tab === "offer" && (
          <OfferForm form={offerForm} setForm={setOfferForm} onSubmit={addOffer} />
        )}
        {tab === "search" && (
          <SearchForm form={searchForm} setForm={setSearchForm} onSubmit={addSearch} />
        )}
      </main>

      {/* QR Modal */}
      {qrOpen && (
        <div className="fixed inset-0 z-20 bg-black/40 flex items-center justify-center p-4" onClick={() => setQrOpen(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold mb-2">Deel demo via QR</h3>
            <p className="text-sm text-gray-600 mb-4">Laat iemand deze QR scannen om de EmptyBack-demo te openen.</p>
            <div className="flex items-center justify-center p-4 border rounded-2xl mb-4">
              <QRCode value={href} size={196} />
            </div>
            <div className="text-xs text-gray-500 break-all mb-4">{href}</div>
            <button className="w-full py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white" onClick={() => setQrOpen(false)}>Sluiten</button>
          </div>
        </div>
      )}

      <footer className="max-w-5xl mx-auto px-4 pb-10 pt-4 text-xs text-gray-500">
        Demo-doeleinden: data en AI-matchscores zijn gesimuleerd. Koppelen met echte TisNix-data kan later via een API.
      </footer>
    </div>
  );
}

function TabButton({ label, active, onClick }) {
  return (
    <button onClick={onClick} className={
      "px-4 py-2 text-sm transition border-r last:border-r-0 " +
      (active
        ? "bg-orange-600 text-white"
        : "bg-white text-gray-700 hover:bg-gray-50")
    }>
      {label}
    </button>
  );
}

function Card({ children }) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">{children}</div>
  );
}

function MatchesView({ matches }) {
  return (
    <div className="grid gap-4">
      <AIIntro />
      {matches.map(({ offer, search, score }) => (
        <Card key={offer.id + "-" + search.id}>
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-mono text-gray-500">Matchscore: {score}%</div>
              <h3 className="text-base font-semibold">{offer.from} → {offer.to} · {offer.date} · {offer.time || "tijd t.b.d."}</h3>
              <p className="text-sm text-gray-600">Aanbieder: <span className="font-medium">{offer.company}</span> — Capaciteit: {offer.capacity || "n.n.b."}</p>
              <p className="text-sm text-gray-600">Notities: {offer.notes || "—"}</p>
              <p className="text-xs text-gray-500">Tags: {(offer.tags || []).join(", ") || "—"}</p>
            </div>
            <div className="md:text-right space-y-1">
              <div className="text-xs text-gray-500">Voor zoekopdracht</div>
              <div className="text-sm font-medium">{search.requester}</div>
              <div className="text-sm text-gray-600">{search.from} → {search.to} · {search.date} · {search.time || "tijd t.b.d."}</div>
              <div className="text-sm text-gray-600">Lading: {search.load || "—"}</div>
              <div className="text-xs text-gray-500">Tags: {(search.tags || []).join(", ") || "—"}</div>
              <div className="pt-2">
                <button className="px-3 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm">Neem contact op</button>
              </div>
            </div>
          </div>
        </Card>
      ))}
      {matches.length === 0 && (
        <Card>
          <p className="text-sm text-gray-600">Nog geen matches. Voeg eerst een aanbod of een zoekopdracht toe.</p>
        </Card>
      )}
    </div>
  );
}

function AIIntro() {
  return (
    <Card>
      <div className="flex items-start gap-3">
        <div className="h-8 w-8 rounded-xl bg-orange-600 text-white flex items-center justify-center font-bold">AI</div>
        <div>
          <h3 className="text-base font-semibold">AI-aanbevelingen</h3>
          <p className="text-sm text-gray-600">Deze demo gebruikt eenvoudige logica om matches te scoren (locatie, datum, tags). In productie kan dit worden uitgebreid met reistijd, capaciteit, temperatuur, ADR-vereisten, CO₂-impact en je eigen businessregels.</p>
        </div>
      </div>
    </Card>
  );
}

function Field({ label, children }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="text-gray-700 font-medium">{label}</span>
      {children}
    </label>
  );
}

function OfferForm({ form, setForm, onSubmit }) {
  return (
    <div className="grid gap-4 max-w-2xl">
      <Card>
        <h3 className="text-base font-semibold mb-3">Ik heb ruimte (aanbieden)</h3>
        <div className="grid md:grid-cols-2 gap-3">
          <Field label="Bedrijf (optioneel)">
            <input className="input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Mijn bedrijf" />
          </Field>
          <div />
          <Field label="Van">
            <input className="input" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} placeholder="Amsterdam" />
          </Field>
          <Field label="Naar">
            <input className="input" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} placeholder="Rotterdam" />
          </Field>
          <Field label="Datum">
            <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
          <Field label="Tijd (optioneel)">
            <input type="time" className="input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
          </Field>
          <Field label="Capaciteit">
            <input className="input" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} placeholder="bijv. 6 pallets / 1200 kg" />
          </Field>
          <Field label="Notities (type, condities)">
            <input className="input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="koel/droog, ADR, maritiem, etc." />
          </Field>
        </div>
        <div className="pt-3">
          <button className="btn-primary" onClick={onSubmit}>Aanbod plaatsen</button>
        </div>
      </Card>
    </div>
  );
}

function SearchForm({ form, setForm, onSubmit }) {
  return (
    <div className="grid gap-4 max-w-2xl">
      <Card>
        <h3 className="text-base font-semibold mb-3">Ik zoek ruimte (vraag plaatsen)</h3>
        <div className="grid md:grid-cols-2 gap-3">
          <Field label="Bedrijf (optioneel)">
            <input className="input" value={form.requester} onChange={(e) => setForm({ ...form, requester: e.target.value })} placeholder="Mijn bedrijf" />
          </Field>
          <div />
          <Field label="Van">
            <input className="input" value={form.from} onChange={(e) => setForm({ ...form, from: e.target.value })} placeholder="Zaandam" />
          </Field>
          <Field label="Naar">
            <input className="input" value={form.to} onChange={(e) => setForm({ ...form, to: e.target.value })} placeholder="Rotterdam" />
          </Field>
          <Field label="Datum">
            <input type="date" className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </Field>
          <Field label="Tijd (optioneel)">
            <input type="text" className="input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} placeholder="bijv. 16:00-18:00" />
          </Field>
          <Field label="Lading">
            <input className="input" value={form.load} onChange={(e) => setForm({ ...form, load: e.target.value })} placeholder="bijv. 4 pallets / 900 kg" />
          </Field>
          <Field label="Beschrijving (materiaal, condities)">
            <input className="input" value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder="bijv. keramische tegels, droog" />
          </Field>
        </div>
        <div className="pt-3">
          <button className="btn-primary" onClick={onSubmit}>Zoekopdracht plaatsen</button>
        </div>
      </Card>
    </div>
  );
}

function inferTagsFromText(text) {
  const t = (text || "").toLowerCase();
  const tags = [];
  if (/(koel|vries|gekoeld)/.test(t)) tags.push("koel");
  if (/(adr|gevaarlijk)/.test(t)) tags.push("adr");
  if (/(maritiem|haven|scheep)/.test(t)) tags.push("maritiem");
  if (/(tegel|steen|vloer|marmer)/.test(t)) tags.push("bouw");
  if (/(pallet|pallets)/.test(t)) tags.push("light-freight");
  if (/(food|vers)/.test(t)) tags.push("food");
  if (tags.length === 0) tags.push("benelux");
  return tags;
}

// --- Minimal styles (Tailwind-like classes expected by demo) ---
const base = `input, button { outline: none; }`;
const styles = `
  .input { all: unset; box-sizing: border-box; width: 100%; border: 1px solid #D1D5DB; border-radius: 0.75rem; padding: 0.5rem 0.75rem; font-size: 0.875rem; }
  .input:focus { box-shadow: 0 0 0 4px rgba(234, 88, 12, 0.4); }
  .btn-primary { display: inline-flex; align-items: center; gap: 0.5rem; border-radius: 0.75rem; background: #EA580C; color: white; padding: 0.5rem 1rem; font-size: 0.875rem; }
  .btn-primary:hover { background: #c94c0a; }
`;

if (typeof document !== "undefined") {
  const styleTag = document.createElement("style");
  styleTag.innerHTML = base + styles;
  document.head.appendChild(styleTag);
}
