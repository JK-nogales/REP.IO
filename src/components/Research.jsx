import React from 'react';
import { Activity, BookOpen, Camera, ClipboardCheck, HeartPulse, ShieldCheck } from 'lucide-react';

const sources = [
  {
    citation: 'Strain et al. (2024)',
    title: 'National, regional, and global trends in insufficient physical activity among adults from 2000 to 2022',
    detail: 'Pooled analysis of 507 population-based surveys involving 5.7 million participants across 197 countries.',
  },
  {
    citation: 'Bull et al. (2020)',
    title: 'World Health Organization 2020 guidelines on physical activity and sedentary behaviour',
    detail: 'The WHO recommends adults accumulate 150–300 minutes of moderate-intensity activity weekly, or an equivalent vigorous-intensity amount, plus muscle strengthening.',
    href: 'https://doi.org/10.1136/bjsports-2020-102955',
  },
  {
    citation: 'Healy et al. (2024)',
    title: 'It’s about time to exercise: Development of the EXPERT model',
    detail: 'An umbrella review and Delphi study describing time-related factors that influence exercise participation.',
    href: 'https://doi.org/10.1136/bjsports-2024-108500',
  },
  {
    citation: 'Essery et al. (2017)',
    title: 'Predictors of adherence to home-based physical therapies: A systematic review',
    detail: 'Reviews factors such as self-efficacy, motivation, social support, and intention associated with adherence.',
    href: 'https://doi.org/10.3109/09638288.2016.1153160',
  },
  {
    citation: 'Cottrell et al. (2017)',
    title: 'Real-time telerehabilitation for musculoskeletal conditions: A systematic review and meta-analysis',
    detail: 'Analysis of 13 studies with 1,520 participants comparing real-time telerehabilitation with standard practice.',
    href: 'https://doi.org/10.1177/0269215516645148',
  },
  {
    citation: 'Biebl et al. (2021)',
    title: 'App-based feedback for rehabilitation exercise correction in knee or hip osteoarthritis',
    detail: 'A prospective cohort study comparing camera-based app feedback with physiotherapist ratings.',
    href: 'https://doi.org/10.2196/26658',
  },
  {
    citation: 'Bazarevsky et al. (2020)',
    title: 'BlazePose: On-device real-time body pose tracking',
    detail: 'Describes a lightweight pose-estimation approach designed for real-time use on mobile devices.',
    href: 'https://doi.org/10.48550/arXiv.2006.10204',
  },
  {
    citation: 'Stenum et al. (2021)',
    title: 'Two-dimensional video-based analysis of human gait using pose estimation',
    detail: 'Compares pose-estimation measurements with 3D motion capture and discusses setup-dependent accuracy.',
    href: 'https://doi.org/10.1371/journal.pcbi.1008935',
  },
];

function Research() {
  return (
    <article className="research-page" aria-labelledby="research-title">
      <header className="research-heading">
        <div>
          <span className="eyebrow">THE STUDY / CHAPTERS 1–2</span>
          <h1 id="research-title">Why Rep.io exists.</h1>
          <p>
            A plain-language guide to the research behind Rep.io: the problem it addresses,
            the ideas that shape the system, and the limits users should understand.
          </p>
        </div>
        <span className="research-heading-mark" aria-hidden="true"><BookOpen size={24} /></span>
      </header>

      <aside className="research-notice" aria-label="Prototype status">
        <ShieldCheck size={17} />
        <p><strong>Research context, not a clinical claim.</strong> The thesis describes the system’s goals and proposed evaluation. This working prototype is not a validated medical device, and its outputs do not replace a trainer, physical therapist, or physician.</p>
      </aside>

      <section className="research-section" aria-labelledby="research-problem-title">
        <div className="research-section-heading">
          <span className="eyebrow">01 / THE PROBLEM</span>
          <h2>Exercise should be easier to fit into everyday life.</h2>
        </div>
        <div className="research-intro-grid">
          <p className="research-lead">
            Busy schedules, travel, and cost can make gym-based exercise harder to maintain.
            Exercising at home removes some of those barriers, but people may not know whether
            they are moving as intended. For rehabilitation, it can also be difficult for a
            therapist to see what happens between appointments.
          </p>
          <div className="research-stat-card">
            <strong>31.3%</strong>
            <span>of adults worldwide did not meet recommended activity levels in 2022</span>
            <small>Strain et al., 2024 · 197 countries</small>
          </div>
        </div>
        <p className="research-footnote">
          The thesis draft leaves the Philippine adult inactivity estimate as a placeholder;
          no local percentage is presented here until it is verified against a published source.
        </p>
      </section>

      <section className="research-section" aria-labelledby="research-idea-title">
        <div className="research-section-heading">
          <span className="eyebrow">02 / THE IDEA</span>
          <h2 id="research-idea-title">A camera-based exercise companion.</h2>
        </div>
        <p className="research-body-copy">
          Rep.io is designed to use a device camera and pose estimation to follow selected
          movements. The research proposes two connected uses: home-fitness guidance and
          therapist-supervised home rehabilitation. It is intended to support professional
          care, not make diagnoses or prescribe treatment.
        </p>
        <div className="research-feature-grid">
          <article className="research-feature-card">
            <Activity size={19} />
            <h3>Home fitness</h3>
            <p>The study aims for exercise recognition, repetition counting, and real-time form feedback for a defined set of bodyweight exercises.</p>
          </article>
          <article className="research-feature-card">
            <HeartPulse size={19} />
            <h3>Rehabilitation support</h3>
            <p>General exercise routines are intended to be assigned or approved by a PT or physician, with progress records available for review.</p>
          </article>
          <article className="research-feature-card">
            <Camera size={19} />
            <h3>Movement analysis</h3>
            <p>A single RGB camera estimates body keypoints. Joint positions and angles can then inform movement tracking and feedback.</p>
          </article>
        </div>
      </section>

      <section className="research-section" aria-labelledby="research-evidence-title">
        <div className="research-section-heading">
          <span className="eyebrow">03 / WHAT THE LITERATURE SAYS</span>
          <h2 id="research-evidence-title">Research informing the design.</h2>
        </div>
        <div className="research-evidence-grid">
          <article>
            <span className="research-evidence-label">ACCESS</span>
            <h3>Time is a real barrier</h3>
            <p>Time-related factors appear repeatedly in research on physical activity. Home workouts may reduce travel and scheduling burdens (Healy et al., 2024).</p>
          </article>
          <article>
            <span className="research-evidence-label">ADHERENCE</span>
            <h3>Support can help people persist</h3>
            <p>Self-efficacy, motivation, and social support are associated with adherence to home-based physical therapy (Essery et al., 2017).</p>
          </article>
          <article>
            <span className="research-evidence-label">REMOTE CARE</span>
            <h3>Remote supervision is promising</h3>
            <p>A review found real-time telerehabilitation effective and comparable to standard practice for several musculoskeletal outcomes (Cottrell et al., 2017).</p>
          </article>
          <article>
            <span className="research-evidence-label">TECHNOLOGY</span>
            <h3>Camera feedback has potential</h3>
            <p>Prior work supports pose estimation for exercise feedback, while emphasizing that camera setup and 2D measurement limitations matter (Biebl et al., 2021; Stenum et al., 2021).</p>
          </article>
        </div>
      </section>

      <section className="research-section" aria-labelledby="research-framework-title">
        <div className="research-section-heading">
          <span className="eyebrow">04 / CONCEPTUAL FRAMEWORK</span>
          <h2 id="research-framework-title">From camera input to useful guidance.</h2>
        </div>
        <div className="research-flow" aria-label="Input, process, and output framework">
          <article>
            <span>INPUT</span>
            <p>Camera video, selected exercise or PT-assigned routine, and professional-approved movement thresholds.</p>
          </article>
          <span className="research-flow-arrow" aria-hidden="true">→</span>
          <article>
            <span>PROCESS</span>
            <p>Estimate body keypoints, calculate joint angles, track repetitions, generate feedback, and record sessions.</p>
          </article>
          <span className="research-flow-arrow" aria-hidden="true">→</span>
          <article>
            <span>OUTPUT</span>
            <p>Movement guidance, session summaries, adherence records for PT review, and evaluation results.</p>
          </article>
        </div>
        <p className="research-footnote">
          This is the study’s proposed Input–Process–Output model. Its intended outcome is
          better-supported home exercise; improved health outcomes have not been established by
          this page or the prototype.
        </p>
      </section>

      <section className="research-section" aria-labelledby="research-theory-title">
        <div className="research-section-heading">
          <span className="eyebrow">05 / DESIGN FOUNDATIONS</span>
          <h2 id="research-theory-title">The ideas behind the experience.</h2>
        </div>
        <div className="research-theory-list">
          <p><strong>Self-efficacy · Bandura (1977)</strong><span>Clear feedback and visible progress are intended to help users build confidence.</span></p>
          <p><strong>Technology Acceptance Model · Davis (1989)</strong><span>The evaluation considers whether users find the system useful and easy to use.</span></p>
          <p><strong>Exercise participation and time · Healy et al. (2024)</strong><span>A home-based, on-demand tool responds to travel time and inflexible schedules.</span></p>
          <p><strong>Pose estimation · Bazarevsky et al. (2020)</strong><span>Body keypoints and joint-angle geometry provide the technical basis for movement tracking.</span></p>
        </div>
      </section>

      <section className="research-section" aria-labelledby="research-prototype-title">
        <div className="research-section-heading">
          <span className="eyebrow">06 / PROTOTYPE & SCOPE</span>
          <h2 id="research-prototype-title">What this version does—and does not do.</h2>
        </div>
        <div className="research-prototype-grid">
          <div>
            <ClipboardCheck size={19} />
            <h3>In this working prototype</h3>
            <ul>
              <li>The Movement Lab uses an on-device pose model to track squats and push-ups, show repetition counts, and display selected joint-angle estimates.</li>
              <li>The Rehabilitation view demonstrates exercise references, demo patient/therapist roles, assignments, and session notes stored in this browser.</li>
              <li>Camera video is processed in the browser; the app does not upload the camera stream.</li>
            </ul>
          </div>
          <div className="research-limits">
            <ShieldCheck size={19} />
            <h3>Important limitations</h3>
            <ul>
              <li>This is not clinical validation, secure authentication, or a connected therapist service. Demo records stay in the local browser.</li>
              <li>A single 2D camera is sensitive to camera position, lighting, clothing, and body visibility; it is not 3D motion capture or a clinical measurement.</li>
              <li>The thesis proposes professional review and expert/end-user evaluation. Do not treat those goals as completed results.</li>
              <li>Rehabilitation exercises must be approved and progressed by a licensed professional. Stop and seek care for severe pain, acute injury, or medical red flags.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="research-section research-references" aria-labelledby="research-references-title">
        <details>
          <summary id="research-references-title">Selected sources from Chapter 2</summary>
          <ol>
            {sources.map((source) => (
              <li key={source.citation}>
                <strong>{source.citation}.</strong> {source.title}. <span>{source.detail}</span>
                {source.href && <> <a href={source.href} target="_blank" rel="noreferrer">View source</a></>}
              </li>
            ))}
            <li><strong>Bandura (1977).</strong> <span>Self-efficacy: Toward a unifying theory of behavioral change.</span></li>
            <li><strong>Davis (1989).</strong> <span>Perceived usefulness, perceived ease of use, and user acceptance of information technology.</span></li>
            <li><strong>Chen &amp; Yang (2020).</strong> <span>Pose Trainer: Correcting exercise posture using pose estimation.</span> <a href="https://arxiv.org/abs/2006.11718" target="_blank" rel="noreferrer">View source</a></li>
            <li><strong>Turner et al. (2024).</strong> <span>A mobile-phone pose-estimation approach for gym-exercise form correction.</span></li>
            <li><strong>Garcia et al. (2022).</strong> <span>Barriers and facilitators of domain-specific physical activity: A systematic review of reviews.</span> <a href="https://doi.org/10.1186/s12889-022-14385-1" target="_blank" rel="noreferrer">View source</a></li>
          </ol>
          <p className="research-reference-note">This page summarizes selected sources listed in the thesis draft. Refer to the full thesis for the complete bibliography and study details.</p>
        </details>
      </section>
    </article>
  );
}

export default Research;
