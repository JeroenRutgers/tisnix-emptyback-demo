// pages/index.js
import React, { useMemo, useState, useEffect } from "react";
import Head from "next/head";

export default function Home() {
  return <TisNixEmptyBackDemoV2 />;
}

function TisNixEmptyBackDemoV2() {
  const [tab, setTab] = useState("matches"); // "offer" | "search" | "matches"

  // Demo data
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

  const matches = useMemo(() => {
    const computeScore = (o, s) => {
      let score = 0;
      const n = (x) => (x || "").trim().toLowerCase();
      if (n(o.from) === n(s.from)) score += 40;
      if (n(o.to) === n(s.to)) score += 40;
      if (o.date && s.date) {
        const d1 = new Date(o.date).getTime();
        const d2 = new Date(s.date).getTime();
        const days = Math.abs(d1 - d2) / (1000 * 60 * 60 * 24);
        score += Math.max(0, 10 - Math.min(10, Math.round(days)));
      }
      const overlap = (o.tags || []).filter((t) => (s.tags || []).includes(t)).length;
      score += overlap * 5;
      return Math.min(100, score);
    };
    const out = [];
    for (const o of offers) for (const s of searches) out.push({ offer: o, search: s, score: computeScore(o, s) });
    return out.sort((a, b) => b.score - a.score);
  }, [offers, searches]);

  // QR
  const [qrOpen, setQrOpen] = useState(false);
  const [href, setHref] = useState("https://demo.tisnix.app/emptyback");
  useEffect(() => { if (typeof window !== "undefined") setHref(window.location.href); }, []);

  const addOffer = () => {
    if (!offerForm.from || !offerForm.to || !offerForm.date) return;
    setOffers((prev) => [{
      id: `OFR-${Math.floor(1000 + Math.random() * 9000)}`,
      company: offerForm.company || "(Mijn bedrijf)", from: offerForm.from, to: offerForm.to,
      date: offerForm.date, time: offerForm.time || "", capacity: offerForm.capacity || "",
      notes: offerForm.notes || "", tags: inferTags(`${offerForm.notes} ${offerForm.capacity}`),
    }, ...prev]);
    setOfferForm({ company: "", from: "", to: "", date: "", time: "", capacity: "", notes: "" });
    setTab("matches");
  };

  const addSearch = () => {
    if (!searchForm.from || !searchForm.to || !searchForm.date) return;
    setSearches((prev) => [{
      id: `SRCH-${Math.floor(9000 + Math.random() * 9000)}`,
      requester: searchForm.requester || "(Mijn bedrijf)", from: searchForm.from, to: searchForm.to,
      date: searchForm.date, time: searchForm.time || "", load: searchForm.load || "",
      desc: searchForm.desc || "", tags: inferTags(`${searchForm.desc} ${searchForm.load}`),
    }, ...prev]);
    setSearchForm({ requester: "", from: "", to: "", date: "", time: "", load: "", desc: "" });
    setTab("matches");
  };

  return (
    <>
      <Head><title>TisNix – EmptyBack (Demo)</title></Head>

      {/* Header */}
      <div className="header">
        <div className="header-inner container">
          <div className="logo">
            <div className="logo-mark">TisNix</div>
            <div>
              <div className="logo-sub">EmptyBack (Demo)</div>
              <div style={{fontSize:12,color:"var(--muted)"}}>AI-gestuurde marktplaats voor restruimte</div>
            </div>
          </div>
          <div style={{display:"flex",gap:8}}>
            <button className="btn btn--ghost" onClick={() => setQrOpen(true)}>Deel via QR</button>
            <a className="btn btn--brand" href="#">Start demo</a>
          </div>
        </div>
      </div>

      {/* Hero */}
      <div className="hero container">
        <div className="hero-inner">
          <div>
            <h1 className="h-title">Slimme matches tussen <span style={{color:"var(--brand)"}}>restruimte</span> en <span style={{color:"var(--brand)"}}>lading</span></h1>
            <p className="h-sub">Maak of vind ritten, laat AI scores berekenen, en leg contact in één klik. Dit is een demo met gesimuleerde data.</p>
          </div>
          <div className="tabs" role="tablist" aria-label="EmptyBack tabs">
            <button className={`tab ${tab==="matches"?"tab--active":""}`} onClick={()=>setTab("matches")}>Matches (AI)</button>
            <button className={`tab ${tab==="offer"?"tab--active":""}`} onClick={()=>setTab("offer")}>Ik heb ruimte</button>
            <button className={`tab ${tab==="search"?"tab--active":""}`} onClick={()=>setTab("search")}>Ik zoek ruimte</button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container grid" style={{paddingBottom:24}}>
        {tab==="matches" && <MatchesView matches={matches} />}
        {tab==="offer" && <OfferForm form={offerForm} setForm={setOfferForm} onSubmit={addOffer} />}
        {tab==="search" && <SearchForm form={searchForm} setForm={setSearchForm} onSubmit={addSearch} />}
      </div>

      {/* QR Modal */}
      {qrOpen && <QrModal href={href} onClose={() => setQrOpen(false)} />}

      <div className="container foot">Demo-doeleinden: data en AI-matchscores zijn gesimuleerd. Koppeling met echte TisNix-data kan later via API.</div>
    </>
  );
}

function MatchesView({ matches }) {
  return (
    <div className="grid">
      <div className="card">
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div className="badge badge--brand">AI actief</div>
          <div className="score">Matchscore <strong>(0–100)</strong></div>
        </div>
      </div>

      {matches.map(({offer, search, score}) => (
        <div className="card" key={offer.id + "-" + search.id}>
          <div className="grid" style={{gap:14}}>
            <div style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"baseline"}}>
              <div style={{fontWeight:700,fontSize:16}}>
                {offer.from} → {offer.to} · {offer.date} · {offer.time || "tijd t.b.d."}
              </div>
              <div className="badge">Score: <strong>{score}%</strong></div>
            </div>

            <div className="grid-2">
              <div>
                <div style={{color:"var(--muted)",fontSize:14,marginBottom:6}}>Aanbieder</div>
                <div style={{fontWeight:600}}>{offer.company}</div>
                <div style={{color:"var(--muted)",fontSize:14}}>Capaciteit: {offer.capacity || "n.n.b."}</div>
                <div style={{color:"var(--muted)",fontSize:14}}>Notities: {offer.notes || "—"}</div>
                <div className="badges" style={{marginTop:8}}>
                  {(offer.tags||[]).map(t => <span className="badge" key={t}>{t}</span>)}
                </div>
              </div>

              <div>
                <div style={{color:"var(--muted)",fontSize:14,marginBottom:6}}>Voor zoekopdracht</div>
                <div style={{fontWeight:600}}>{search.requester}</div>
                <div style={{color:"var(--muted)",fontSize:14}}>{search.from} → {search.to} · {search.date} · {search.time || "tijd t.b.d."}</div>
                <div style={{color:"var(--muted)",fontSize:14}}>Lading: {search.load || "—"}</div>
                <div className="badges" style={{marginTop:8}}>
                  {(search.tags||[]).map(t => <span className="badge" key={t}>{t}</span>)}
                </div>
                <div style={{marginTop:12}}>
                  <button className="btn btn--brand">Neem contact op</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}

      {matches.length===0 && (
        <div className="card"><div style={{color:"var(--muted)"}}>Nog geen matches. Voeg eerst een aanbod of zoekopdracht toe.</div></div>
      )}
    </div>
  );
}

function OfferForm({ form, setForm, onSubmit }) {
  return (
    <div className="card">
      <div style={{fontWeight:700,marginBottom:10}}>Ik heb ruimte (aanbieden)</div>
      <div className="grid-2">
        <Field label="Bedrijf (optioneel)">
          <input className="input" value={form.company} onChange={(e)=>setForm({...form, company:e.target.value})} placeholder="Mijn bedrijf"/>
        </Field>
        <div/>
        <Field label="Van">
          <input className="input" value={form.from} onChange={(e)=>setForm({...form, from:e.target.value})} placeholder="Amsterdam"/>
        </Field>
        <Field label="Naar">
          <input className="input" value={form.to} onChange={(e)=>setForm({...form, to:e.target.value})} placeholder="Rotterdam"/>
        </Field>
        <Field label="Datum">
          <input type="date" className="input" value={form.date} onChange={(e)=>setForm({...form, date:e.target.value})}/>
        </Field>
        <Field label="Tijd (optioneel)">
          <input type="time" className="input" value={form.time} onChange={(e)=>setForm({...form, time:e.target.value})}/>
        </Field>
        <Field label="Capaciteit">
          <input className="input" value={form.capacity} onChange={(e)=>setForm({...form, capacity:e.target.value})} placeholder="bijv. 6 pallets / 1200 kg"/>
        </Field>
        <Field label="Notities (type, condities)">
          <input className="input" value={form.notes} onChange={(e)=>setForm({...form, notes:e.target.value})} placeholder="koel/droog, ADR, maritiem, etc."/>
        </Field>
      </div>
      <div style={{marginTop:12}}>
        <button className="btn btn--brand" onClick={onSubmit}>Aanbod plaatsen</button>
      </div>
    </div>
  );
}

function SearchForm({ form, setForm, onSubmit }) {
  return (
    <div className="card">
      <div style={{fontWeight:700,marginBottom:10}}>Ik zoek ruimte (vraag plaatsen)</div>
      <div className="grid-2">
        <Field label="Bedrijf (optioneel)">
          <input className="input" value={form.requester} onChange={(e)=>setForm({...form, requester:e.target.value})} placeholder="Mijn bedrijf"/>
        </Field>
        <div/>
        <Field label="Van">
          <input className="input" value={form.from} onChange={(e)=>setForm({...form, from:e.target.value})} placeholder="Zaandam"/>
        </Field>
        <Field label="Naar">
          <input className="input" value={form.to} onChange={(e)=>setForm({...form, to:e.target.value})} placeholder="Rotterdam"/>
        </Field>
        <Field label="Datum">
          <input type="date" className="input" value={form.date} onChange={(e)=>setForm({...form, date:e.target.value})}/>
        </Field>
        <Field label="Tijd (optioneel)">
          <input type="text" className="input" value={form.time} onChange={(e)=>setForm({...form, time:e.target.value})} placeholder="bijv. 16:00-18:00"/>
        </Field>
        <Field label="Lading">
          <input className="input" value={form.load} onChange={(e)=>setForm({...form, load:e.target.value})} placeholder="bijv. 4 pallets / 900 kg"/>
        </Field>
        <Field label="Beschrijving (materiaal, condities)">
          <input className="input" value={form.desc} onChange={(e)=>setForm({...form, desc:e.target.value})} placeholder="bijv. keramische tegels, droog"/>
        </Field>
      </div>
      <div style={{marginTop:12}}>
        <button className="btn btn--brand" onClick={onSubmit}>Zoekopdracht plaatsen</button>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="grid" style={{gap:6}}>
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

function QrModal({ href, onClose }) {
  const [Qr, setQr] = useState(null);
  useEffect(()=>{ (async()=>{ const m = await import("qrcode.react"); setQr(()=>m.QRCode); })(); }, []);
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.4)",display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={onClose}>
      <div className="card" style={{width:380}} onClick={(e)=>e.stopPropagation()}>
        <div style={{fontWeight:700,marginBottom:6}}>Deel demo via QR</div>
        <div style={{color:"var(--muted)",fontSize:14,marginBottom:16}}>Laat iemand deze QR scannen om de EmptyBack-demo te openen.</div>
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",padding:16,border:"1px solid var(--line)",borderRadius:12,marginBottom:12}}>
          {Qr ? <Qr value={href} size={196}/> : "QR laden..."}
        </div>
        <div style={{fontSize:12,color:"var(--muted)",wordBreak:"break-all",marginBottom:12}}>{href}</div>
        <button className="btn btn--brand" onClick={onClose} style={{width:"100%"}}>Sluiten</button>
      </div>
    </div>
  );
}

function inferTags(text){
  const t = (text||"").toLowerCase();
  const tags=[];
  if(/(koel|vries|gekoeld)/.test(t)) tags.push("koel");
  if(/(adr|gevaarlijk)/.test(t)) tags.push("adr");
  if(/(maritiem|haven|scheep)/.test(t)) tags.push("maritiem");
  if(/(tegel|steen|vloer|marmer)/.test(t)) tags.push("bouw");
  if(/(pallet|pallets)/.test(t)) tags.push("light-freight");
  if(/(food|vers)/.test(t)) tags.push("food");
  if(tags.length===0) tags.push("benelux");
  return tags;
}
