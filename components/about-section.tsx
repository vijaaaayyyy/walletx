export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="mt-14 scroll-mt-2">
      <h2 id="about-title" className="text-[34px] font-bold leading-tight tracking-[-0.022em]">
        About
      </h2>
      <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">
        A small demo that pairs an ordinary wallet search with two quantum-flavoured ideas.
      </p>

      <div className="mt-4 space-y-2.5">
        <article className="rounded-2xl bg-surface p-4">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em]">What you can do here</h3>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
            Search, filter and sort 100 sample transactions in the Wallet tab. Open any row to see its ledger
            record, and run a simulated Grover search that boosts its probability over 8 iterations. The Ledger tab lets you edit a
            record and check whether the hash chain notices.
          </p>
        </article>

        <article className="rounded-2xl bg-surface p-4">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em]">What is real and what is simulated</h3>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[13.5px] leading-relaxed text-muted-foreground">
            <li>Search, filters, sorting and the ledger math run entirely in your browser.</li>
            <li>The hash chain uses real SHA-256 with a fixed JSON key order.</li>
            <li>
              Grover&apos;s algorithm is simulated classically with 128 probability amplitudes (7 qubits, 8
              iterations). It is not running on quantum hardware.
            </li>
            <li>All transactions, merchants and references are fictional sample data.</li>
          </ul>
        </article>

        <article className="rounded-2xl bg-surface p-4">
          <h3 className="text-[15px] font-semibold tracking-[-0.01em]">The honest limit of a hash chain</h3>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">
            A plain chain catches edits only while the newest hash is stored somewhere the editor cannot rewrite.
            Real systems sign or anchor that head hash. Rebuild chain shows what an attacker with full write
            access could do — and why anchoring matters.
          </p>
        </article>
      </div>
    </section>
  )
}
