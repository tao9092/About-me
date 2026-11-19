import Link from "next/link";
import type { CSSProperties } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Award,
  Trophy,
} from "lucide-react";
import { listContent, publicStats, siteProfile } from "@/lib/content";
import { AurosHeroMotion, Reveal } from "@/components/editorial-motion";
import { IntroGate } from "@/components/intro-gate";
import { ParticleSphere } from "@/components/particle-sphere";
import { MusicalMetrics } from "@/components/musical-metrics";
import { ScrambleText } from "@/components/scramble-text";
import { CapabilityAtlas } from "@/components/capability-atlas";
import { SignalCosmos } from "@/components/signal-cosmos";
import { EvidenceRail } from "@/components/evidence-rail";

// Records decode one after another as they first come into view; later ones
// share the last delay, so a record reached by scrolling decodes at once.
// Static, refreshed in the background at most once a minute and at once when
// the admin changes content, so a visit is served straight from the CDN.
export const revalidate = 60;

const stagger = (index: number) => Math.min(index, 3) * 90;

/** A hero ring as the opening draws it (fixes.css, "The rings are drawn"): each
 * half of the ring, behind a turning edge, over a copy of the ring that holds still. */
function RingDraw({ ring }: { ring: "ring-one" | "ring-two" }) {
  const half = (side: "is-right" | "is-left") => (
    <i className={`ring-draw-sweep ${side}`}>
      <i className="ring-draw-counter">
        <i className="ring-draw-half">
          <i className="ring-draw-frame">
            <span className={`orb-ring ${ring} ring-draw-line`} />
            <span className={`orb-ring ${ring} ring-draw-line is-fading`} />
          </i>
        </i>
      </i>
    </i>
  );
  return (
    <div className={`ring-draw ${ring}-draw`} aria-hidden>
      {half("is-right")}
      {half("is-left")}
    </div>
  );
}

export default async function Home() {
  const [profile, stats, competitions, projects, skills] =
    await Promise.all([
      siteProfile(),
      publicStats(),
      listContent("competitions", { limit: 100 }),
      listContent("projects", { limit: 100 }),
      listContent("skills", { limit: 100 }),
    ]);
  const metrics = [
    { label: "Competitions", value: stats.competitions, href: "/competitions" },
    { label: "Certificates", value: stats.certificates, href: "/certificates" },
    { label: "Projects", value: stats.projects, href: "/projects" },
    { label: "Awards", value: stats.awards, href: "/awards" },
    { label: "Experiences", value: stats.experiences, href: "/experience" },
  ];
  return (
    <div className="auros-home">
      <section className="auros-hero hero-intro">
        <div className="hero-intro-curtain" aria-hidden>
          <span className="curtain-bloom" />
          <span className="curtain-line" />
          <span className="curtain-flare" />
        </div>
        <IntroGate />
        <div className="auros-grid" aria-hidden />
        <div className="scan-line" aria-hidden />
        <div className="hero-status">
          <span>
            <i /> Portfolio online
          </span>
          <span>MY / {new Date().getFullYear()}</span>
        </div>
        <div className="auros-hero-copy">
          <p className="auros-kicker">Personal Achievement Hub</p>
          <h1 className="auros-name">
            <span className="sr-only">Tao</span>
            <span
              className="auros-line-mask hero-name-letters"
              data-text="Tao"
              aria-hidden
            >
              {Array.from("Tao").map((letter, index) => (
                <span
                  style={{ "--letter": index } as CSSProperties}
                  key={index}
                >
                  {letter}
                </span>
              ))}
            </span>
          </h1>
          <p className="auros-headline">
            <span className="auros-line-mask">
              <span>{profile?.headline_en}</span>
            </span>
          </p>
          <p className="auros-lead">{profile?.bio_en}</p>
          <div className="auros-actions">
            <Link href="/projects" className="aurora-button">
              Explore my work <ArrowUpRight />
            </Link>
            <Link href="/resume" className="ghost-button">
              View résumé
            </Link>
          </div>
        </div>
        <AurosHeroMotion>
          <div className="hero-orb-stage">
            <ParticleSphere density="high" assemble />
            <div className="orb-ring ring-one" />
            <RingDraw ring="ring-one" />
            <div className="orb-ring ring-two" />
            <RingDraw ring="ring-two" />
            <div className="orb-label label-a">
              <span>01</span> Projects
            </div>
            <div className="orb-label label-b">
              <span>02</span> Credentials
            </div>
            <div className="orb-label label-c">
              <span>03</span> Experience
            </div>
          </div>
        </AurosHeroMotion>
        <a href="#signal" className="scroll-signal">
          <span>Scroll to signal</span>
          {/* The bounce is on this wrapper, not on the svg: Chrome cannot run an
              svg's animation on the compositor, and that one alone made the
              whole page redo a main-thread frame on every refresh. */}
          <span className="scroll-signal-arrow" aria-hidden>
            <ArrowDown />
          </span>
        </a>
      </section>

      <section className="signal-section" id="signal">
        <div className="signal-stars" aria-hidden>
          <i />
          <i />
          <i />
        </div>
        <SignalCosmos />
        <Reveal>
          <div className="auros-section-head">
            <p className="auros-kicker">Signal / 01</p>
            <h2>
              Proof, organised.
              <br />
              Progress, visible.
            </h2>
            <p>
              Every number is calculated from published records — a live
              snapshot rather than a manually written claim.
            </p>
          </div>
        </Reveal>
        <Reveal>
          <MusicalMetrics metrics={metrics} />
        </Reveal>
      </section>

      <section className="evidence-section">
        <Reveal>
          <div className="auros-section-head">
            <p className="auros-kicker">Validated learning / 02</p>
            <h2>
              Where curiosity
              <br />
              meets evidence.
            </h2>
          </div>
        </Reveal>
        <div className="evidence-control-board">
          <section className="evidence-console competition-console">
            <header>
              <div>
                <span className="console-status">
                  <i /> Verified records
                </span>
                <h3>Competitions</h3>
              </div>
              <strong>{String(competitions.length).padStart(2, "0")}</strong>
              <Link href="/competitions">View index</Link>
            </header>
            <EvidenceRail
              label="All competition records"
              count={competitions.length}
            >
              {competitions.map((item, index) => (
                <Link
                  className="evidence-dossier competition-dossier"
                  href={`/competitions/${String(item.slug)}`}
                  key={String(item.id)}
                >
                  <div className="dossier-topline">
                    <span>
                      COMP /{" "}
                      <ScrambleText
                        text={String(index + 1).padStart(2, "0")}
                        delay={stagger(index)}
                      />
                    </span>
                    <em>
                      <ScrambleText
                        text={String(item.competition_date ?? "").slice(0, 4)}
                        delay={260 + stagger(index)}
                      />
                    </em>
                  </div>
                  <h4>
                    <ScrambleText
                      text={String(item.title_en)}
                      delay={70 + stagger(index)}
                    />
                  </h4>
                  <p className="dossier-meta">
                    <ScrambleText
                      text={String(item.organizer ?? "Competition")}
                      delay={140 + stagger(index)}
                    />
                  </p>
                  <div
                    className="competition-result"
                    aria-label="Competition result"
                  >
                    {Boolean(item.placement) && (
                      <span className="rank-badge">
                        <Trophy aria-hidden />
                        <span className="result-label">Result /</span>
                        <ScrambleText
                          text={String(item.placement)}
                          delay={200 + stagger(index)}
                          className="result-value"
                        />
                      </span>
                    )}
                    {Boolean(item.award) && (
                      <span className="award-badge">
                        <Award aria-hidden />
                        <span className="result-label">Award /</span>
                        <ScrambleText
                          text={String(item.award)}
                          delay={230 + stagger(index)}
                          className="result-value"
                        />
                      </span>
                    )}
                  </div>
                  <div className="dossier-action">
                    <span>Open verified record</span>
                    <ArrowUpRight />
                  </div>
                </Link>
              ))}
            </EvidenceRail>
          </section>

          <section className="evidence-console project-console">
            <header>
              <div>
                <span className="console-status">
                  <i /> Built records
                </span>
                <h3>Projects</h3>
              </div>
              <strong>{String(projects.length).padStart(2, "0")}</strong>
              <Link href="/projects">View index</Link>
            </header>
            <EvidenceRail
              label="All project records"
              count={projects.length}
            >
              {projects.length === 0 && (
                <p className="evidence-empty">
                  Project records are being prepared. They will appear here
                  once published.
                </p>
              )}
              {projects.map((item, index) => (
                <Link
                  className="evidence-dossier project-dossier"
                  href={`/projects/${String(item.slug)}`}
                  key={String(item.id)}
                >
                  <div className="dossier-topline">
                    <span>
                      BUILD /{" "}
                      <ScrambleText
                        text={String(index + 1).padStart(2, "0")}
                        delay={stagger(index)}
                      />
                    </span>
                    <em>
                      <ScrambleText
                        text={String(
                          item.project_date ?? item.updated_at ?? "",
                        ).slice(0, 4)}
                        delay={230 + stagger(index)}
                      />
                    </em>
                  </div>
                  <h4>
                    <ScrambleText
                      text={String(item.title_en)}
                      delay={70 + stagger(index)}
                    />
                  </h4>
                  <p className="dossier-meta">
                    <ScrambleText
                      text={
                        Array.isArray(item.tech_stack) &&
                        item.tech_stack.length > 0
                          ? item.tech_stack.map(String).join(" · ")
                          : String(item.summary_en ?? "Selected project")
                      }
                      delay={150 + stagger(index)}
                    />
                  </p>
                  <div className="project-state">
                    <span>Build status</span>
                    <strong>Published</strong>
                  </div>
                  <div className="dossier-action">
                    <span>Open project record</span>
                    <ArrowUpRight />
                  </div>
                </Link>
              ))}
            </EvidenceRail>
          </section>
        </div>
      </section>

      <section className="capabilities-section">
        <Reveal>
          <div className="auros-section-head horizontal">
            <div>
              <p className="auros-kicker">Capabilities / 03</p>
              <h2>
                Shaped across
                <br />
                every field.
              </h2>
            </div>
            <p>
              What I explore shapes how I learn, think, move and contribute
              to the people and systems around me.
            </p>
          </div>
        </Reveal>
        <CapabilityAtlas
          skills={skills.map((skill) => ({
            title: String(skill.title_en),
            category: String(skill.skill_category ?? "General"),
            proficiency: String(skill.proficiency ?? "Practised"),
            summary: String(skill.summary_en ?? ""),
          }))}
        />
      </section>

      <section className="auros-contact">
        <Reveal>
          <p className="auros-kicker">Open channel / 04</p>
          <h2>
            Have a challenge
            <br />
            worth solving?
          </h2>
          <div>
            <a
              className="aurora-button"
              href={`mailto:${process.env.ADMIN_EMAIL ?? "hello@example.com"}`}
            >
              Start a conversation <ArrowUpRight />
            </a>
            <p>
              Available for collaborations, competitions, learning opportunities
              and ambitious ideas.
            </p>
          </div>
        </Reveal>
        <div className="contact-orb" aria-hidden>
          <ParticleSphere density="medium" label="" />
        </div>
      </section>
    </div>
  );
}
