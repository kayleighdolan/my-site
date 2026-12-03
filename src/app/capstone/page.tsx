import { ComingSoon } from "@/components/ComingSoon";
import { HistoryChart } from "@/components/capstone/HistoryChart";
import { OutcomeHistograms } from "@/components/capstone/OutcomeHistograms";
import { RecipeDag } from "@/components/capstone/RecipeDag";
import { loadLatest } from "@/lib/capstone-store";
import { simulateAll } from "@/lib/capstone-simulate";

export const metadata = { title: "Capstone — bakery bake quantity" };

// Freshness contract: without this, Next.js may serve a cached copy and the
// grader would see numbers from before the decide route answered.
export const dynamic = "force-dynamic";

function money(n: number) {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

function in100(chance: number) {
  return `${Math.round(chance * 100)} in 100`;
}

export default async function CapstonePage() {
  const latest = await loadLatest();

  if (!latest) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="A one-page report for the bakery owner on how many artisan loaves to bake each day. Built after Lane 5 — run npm run try-capstone once so this page has something to show."
      />
    );
  }

  const { probe, answer } = latest;
  const results = simulateAll(probe);
  if (!results) {
    return (
      <ComingSoon
        lane={5}
        title="Capstone: Live Decision Service"
        description="simulateRun() is not written yet, so this report has no results to show."
      />
    );
  }

  const chosen = probe.candidates.find((c) => c.id === answer.action)!;
  const other = probe.candidates.find((c) => c.id !== answer.action)!;
  const chosenOut = answer.outcomes[chosen.id];
  const otherOut = answer.outcomes[other.id];
  const labels = Object.fromEntries(probe.candidates.map((c) => [c.id, c.label]));
  const unit = String(probe.scenario.params.unit);
  const thin = probe.dag.nodes.find((n) => n.basedOn != null);
  const beatsPct = Math.round(answer.chanceActionBeatsOther * 100);

  return (
    <main className="mx-auto max-w-3xl px-6 py-14">
      <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
        Capstone · for {String(probe.scenario.params.reader)}
      </p>
      <h1 className="mt-3 text-4xl font-bold">How many loaves a day should the bakery bake?</h1>

      {/* ── 1. What should I do? ───────────────────────────────────────── */}
      <section className="mt-10">
        <h2 className="text-2xl font-bold">What should I do?</h2>
        {/* TODO(yours): rewrite this recommendation in your own words. Keep the numbers. */}
        <p data-capstone="recommendation" className="mt-3 max-w-prose text-lg">
          Bake {chosen.label}: a typical week lands around {money(chosenOut.typical)} of profit, and
          it would fall short of the {money(probe.limit.atLeast)} target only {in100(chosenOut.chanceShort)}{" "}
          weeks.
        </p>
        <p className="mt-4 text-sm text-muted">
          Recommended option{" "}
          <span data-capstone="action" className="font-semibold text-ink">
            {answer.action}
          </span>
          · typical result{" "}
          <span data-capstone="typical-result" className="font-semibold text-ink">
            {money(chosenOut.typical)}
          </span>
          · chance of falling short{" "}
          <span data-capstone="chance-short" className="font-semibold text-ink">
            {in100(chosenOut.chanceShort)}
          </span>
        </p>
      </section>

      {/* ── 2. Why not the other option? ───────────────────────────────── */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold">Why not the other option?</h2>
        {/* TODO(yours): rewrite — say what they give up and what they avoid. */}
        <p className="mt-3 max-w-prose text-muted">
          {other.label} has a higher typical week ({money(otherOut.typical)}), but it misses the{" "}
          {money(probe.limit.atLeast)} floor {in100(otherOut.chanceShort)} weeks — more often than the{" "}
          {in100(probe.limit.maxChance)} you said you can accept. Choosing {chosen.label} gives up some
          typical profit to stay inside that risk.
        </p>
        <div data-capstone="outcome-chart" className="mt-6">
          <OutcomeHistograms
            results={results}
            labels={labels}
            limit={probe.limit.atLeast}
            unit={unit}
          />
        </div>
        <p className="mt-3 text-sm text-muted">
          Each chart is 10,000 possible weeks. The dashed line is your {money(probe.limit.atLeast)}{" "}
          limit. More mass left of the line means more weeks that fall short.
        </p>
      </section>

      {/* ── 3. How sure can I be? ──────────────────────────────────────── */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold">How sure can I be?</h2>
        {/* TODO(yours): rewrite the uncertainty paragraph in your voice. */}
        <p data-capstone="uncertainty" className="mt-3 max-w-prose text-muted">
          For {chosen.label}, nine weeks in ten land between {money(chosenOut.low)} and{" "}
          {money(chosenOut.high)}. For {other.label}, that band is {money(otherOut.low)} to{" "}
          {money(otherOut.high)}. In the same simulated week, {chosen.label} beats {other.label}{" "}
          {beatsPct} times in 100.{" "}
          {thin
            ? `The average daily demand rests on only ${thin.basedOn} past days; more days of sales would narrow both pictures and could change which option looks safer.`
            : "More days of sales would narrow both pictures."}
        </p>
        {/* TODO(yours): optional — what would change the recommendation (lower limit, steadier demand). */}
        <p className="mt-3 max-w-prose text-muted">
          If you could accept missing {money(probe.limit.atLeast)} more often than{" "}
          {in100(probe.limit.maxChance)}, or if a longer history showed demand is steadier than these{" "}
          {probe.history.length} days suggest, {other.label} could become the better call.
        </p>
      </section>

      {/* ── 4. Where do these numbers come from? ───────────────────────── */}
      <section className="mt-12">
        <h2 className="text-2xl font-bold">Where do these numbers come from?</h2>
        {/* TODO(yours): one short sentence introducing the history. */}
        <p className="mt-3 max-w-prose text-muted">
          These are the {probe.history.length} past days of how many loaves customers wanted.
        </p>
        <div
          data-capstone="all-data-chart"
          data-points={probe.history.length}
          className="mt-4"
        >
          <HistoryChart history={probe.history} />
        </div>

        {/* TODO(yours): one short sentence introducing the recipe. */}
        <p className="mt-8 max-w-prose text-muted">
          Each simulated week follows this recipe: draw the uncertain average once, then each day&apos;s
          demand, then both bake quantities&apos; profits from that same demand.
        </p>
        <div data-capstone="dag" data-nodes={probe.dag.nodes.length} className="mt-4">
          <RecipeDag probe={probe} />
        </div>
      </section>
    </main>
  );
}
