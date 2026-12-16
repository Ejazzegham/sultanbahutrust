import "./shajra.css";
import { SHAJRA_HONORIFIC } from "@/config/shajra";
import type { Shajra } from "@/services/shajra";

/** A line of verse; the durood phrase is drawn smaller, as in the printed shajra. */
function Line({ text }: { text: string }) {
  return (
    <>
      {text.split(SHAJRA_HONORIFIC).flatMap((part, i, all) =>
        i < all.length - 1 ? [part, <span key={i} className="honorific">{SHAJRA_HONORIFIC}</span>] : [part],
      )}
    </>
  );
}

/** The framed Shajra Mubarakah: heartbeat watermark, golden mehrab heading, couplets. Content comes from the admin. */
export function ShajraDocument({ shajra, toolbar }: { shajra: Shajra; toolbar?: React.ReactNode }) {
  return (
    <div className="shj" lang="ur">
      {toolbar}
      <div className="frame">
        <div className="card">
          <i className="orn tl" /><i className="orn tr" /><i className="orn bl" /><i className="orn br" />
          <div className="stage" aria-hidden="true">
            <div className="beat hoo"><img src="/images/shajra/hoo.webp" alt="" /></div>
            <div className="beat heart"><img src="/images/shajra/heart.webp" alt="" /><img className="word" src="/images/shajra/heart-word.webp" alt="" /></div>
            <div className="beat plaque"><img src="/images/shajra/plaque.webp" alt="" /><img className="word" src="/images/shajra/plaque-word.webp" alt="" /></div>
          </div>
          <div className="content">
            <header className="title">
              <div className="mehrab">
                <svg className="finial" viewBox="0 0 120 64" aria-hidden="true">
                  <defs><linearGradient id="shj-gf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3c8" /><stop offset=".5" stopColor="#d9b563" /><stop offset="1" stopColor="#8f6c25" /></linearGradient></defs>
                  <path d="M60 2C67 15 73 22 60 36C47 22 53 15 60 2Z" fill="url(#shj-gf)" />
                  <path d="M60 40C46 40 34 33 26 20C40 21 52 28 60 40Z" fill="url(#shj-gf)" />
                  <path d="M60 40C74 40 86 33 94 20C80 21 68 28 60 40Z" fill="url(#shj-gf)" />
                  <path d="M18 46Q60 34 102 46" fill="none" stroke="url(#shj-gf)" strokeWidth="2" strokeLinecap="round" />
                  <path d="M60 40L67 48L60 56L53 48Z" fill="url(#shj-gf)" />
                  <circle cx="60" cy="60" r="2.4" fill="url(#shj-gf)" />
                </svg>
                <svg className="arch" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
                  <defs><linearGradient id="shj-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff3c8" /><stop offset=".3" stopColor="#d9b563" /><stop offset=".6" stopColor="#8f6c25" /><stop offset="1" stopColor="#f0d88a" /></linearGradient></defs>
                  <path className="a1" d="M5 300V164C5 98 240 72 500 6C760 72 995 98 995 164V300" />
                  <path className="a2" d="M21 300V168C21 110 250 86 500 30C750 86 979 110 979 168V300" />
                  <path className="a3" d="M37 300V172C37 122 260 100 500 54C740 100 963 122 963 172V300" />
                  <path className="a4" d="M53 300V176C53 134 270 114 500 76C730 114 947 134 947 176V300" />
                </svg>
                <div className="spark" aria-hidden="true"><i /><i /><i /></div>
                <h1>{shajra.title}</h1>
              </div>
              <div className="rule" />
            </header>
            <div className="divider" />
            <section aria-label={shajra.title}>
              {shajra.couplets.map(([a, b], i) => (
                <div key={i}>
                  <div className="sher"><p><Line text={a} /></p>{b && <p className="radif"><Line text={b} /></p>}</div>
                  <div className="divider" />
                </div>
              ))}
            </section>
            <footer className="powered">
              <div className="f-orn" aria-hidden="true"><i /></div>
              <span>Powered by</span><b>Bahu Technology</b>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
