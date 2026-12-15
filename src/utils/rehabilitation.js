export const REHAB_STORAGE_KEY = 'rep.io.rehabilitation.v1';

export const DEMO_PATIENTS = [
  { id: 'patient-alex', name: 'Alex Morgan' },
  { id: 'patient-jamie', name: 'Jamie Lee' },
];

export const REHAB_CONDITIONS = [
  {
    id: 'lateral-ankle-sprain',
    name: 'Lateral ankle sprain',
    evidence: 'Exercise-based rehabilitation lowers the risk of recurrent sprains compared with usual care. Sensory training, multiplanar single-leg challenges, and jumping and landing work are important parts of progression.',
    phases: [
      {
        name: 'Early',
        exercises: [
          {
            name: 'Ankle alphabet tracing',
            image: '/rehab/ankle-alphabet.png',
            alt: 'Foot tracing letters of the alphabet in the air',
            instructions: 'Trace the alphabet with your foot using comfortable, pain-free ankle movement.',
          },
        ],
      },
      {
        name: 'Middle',
        exercises: [
          {
            name: 'Resistance-band ankle inversion',
            image: '/rehab/ankle-band-inversion.png',
            alt: 'Start and end positions for ankle inversion against a resistance band',
            instructions: 'Move the foot inward against the band with controlled, comfortable motion. The supplied picture demonstrates inversion; ask your PT for eversion instruction separately.',
          },
          {
            name: 'Single-leg calf raise',
            image: '/rehab/single-leg-calf-raise.png',
            alt: 'Two positions of a supported single-leg calf raise',
            instructions: 'Use a stable support, rise through the forefoot, then lower with control. Follow your PT’s prescribed range and support level.',
          },
          {
            name: 'Single-leg balance on foam',
            image: '/rehab/single-leg-balance-foam.png',
            alt: 'Single-leg balance while standing on a foam pad',
            instructions: 'Only use an unstable surface when your PT says it is appropriate, near a stable support, and with someone nearby if needed.',
          },
        ],
      },
      {
        name: 'Late',
        exercises: [
          {
            name: 'Lateral single-leg hops',
            image: '/rehab/lateral-hops.png',
            alt: 'Athlete preparing for and performing a single-leg lateral hop',
            instructions: 'Higher-impact hopping should only be attempted after clinician clearance and progression criteria are met.',
          },
          {
            name: 'Multidirectional lunges',
            image: '/rehab/multidirectional-lunges.png',
            alt: 'Forward, lateral, and backward lunge directions',
            instructions: 'Practice the directions shown only within a pain-tolerable range and as approved by your PT.',
          },
          {
            name: 'Jump and stick the landing',
            image: '/rehab/jump-and-land.png',
            alt: 'Three stages of a lateral jump and controlled single-leg landing',
            instructions: 'Jump-and-land drills are advanced impact work. Attempt only after PT clearance and with suitable space.',
          },
        ],
      },
    ],
    cameraTrackable: ['lunge', 'single-leg balance'],
  },
  {
    id: 'hamstring-strain',
    name: 'Hamstring strain',
    evidence: 'Lengthening-focused eccentric exercise can reduce reinjury and speed return to play compared with conventional strengthening. Eccentric loading and hip-extensor strengthening should be progressed toward a graded return to high-speed running.',
    phases: [
      {
        name: 'Early',
        exercises: ['Isometric bridge hold', 'Prone leg-curl hold', 'Glute bridges'],
      },
      {
        name: 'Middle',
        exercises: ['Romanian deadlifts', 'Slider leg curls', 'Nordic hamstring curls', 'Gradual eccentric loading'],
      },
      {
        name: 'Late',
        exercises: ['Extender-style lengthening drills', 'Diver-style lengthening drills', 'Graded return to sprinting'],
      },
    ],
    cameraTrackable: ['bridge'],
  },
  {
    id: 'acl-injury',
    name: 'ACL injury',
    evidence: 'After ACL reconstruction, exercise is the mainstay of rehabilitation. Progression should be gated by the surgeon or physiotherapist using objective strength and hop-test criteria.',
    requiresSupervision: true,
    phases: [
      {
        name: 'Early',
        exercises: ['Knee-extension restoration', 'Quadriceps activation', 'Straight-leg raises'],
      },
      {
        name: 'Middle',
        exercises: ['Mini-squats', 'Step-ups', 'Leg press', 'Single-leg balance'],
      },
      {
        name: 'Late',
        exercises: ['Lunges', 'Controlled landing drills', 'Hop progressions', 'Agility work'],
      },
    ],
    cameraTrackable: ['squat', 'step-down', 'lunge', 'single-leg balance'],
  },
  {
    id: 'patellofemoral-pain',
    name: 'Patellofemoral pain',
    evidence: 'Exercise targeting the posterior hip and quadriceps is an effective approach. Some protocols begin with an isolated gluteal-strengthening block before quadriceps loading.',
    phases: [
      {
        name: 'Weeks 1–3',
        exercises: ['Clamshells', 'Side-lying hip abduction', 'Glute bridges'],
      },
      {
        name: 'Strengthening',
        exercises: ['Bodyweight squats to a pain-free depth', 'Step-downs', 'Lunges'],
      },
      {
        name: 'Advanced',
        exercises: ['Single-leg squats', 'Gradual return to running'],
      },
    ],
    cameraTrackable: ['bridge', 'squat', 'step-down', 'lunge'],
  },
  {
    id: 'rotator-cuff-pain',
    name: 'Rotator cuff–related shoulder pain',
    evidence: 'A graduated exercise program is first-line care for many rotator cuff conditions. The optimal dose and protocol vary, so the supervising clinician should set the progression.',
    phases: [
      {
        name: 'Early',
        exercises: ['Pain-limited external-rotation isometric', 'Pain-limited internal-rotation isometric', 'Scapular setting'],
      },
      {
        name: 'Middle',
        exercises: ['Resistance-band external rotation', 'Resistance-band rows', 'Side-lying external rotation', 'Wall slides'],
      },
      {
        name: 'Late',
        exercises: ['Overhead strengthening', 'Plyometric ball work', 'Sport-specific throwing progression', 'Sport-specific swinging progression'],
      },
    ],
    cameraTrackable: [],
  },
];

export function createInitialRehabData() {
  return {
    version: 1,
    patients: DEMO_PATIENTS,
    assignments: [],
    sessions: [],
  };
}

export function readRehabData(storage = window.localStorage) {
  const saved = storage.getItem(REHAB_STORAGE_KEY);
  if (!saved) return createInitialRehabData();

  const data = JSON.parse(saved);
  if (
    data?.version !== 1 ||
    !Array.isArray(data.patients) ||
    !Array.isArray(data.assignments) ||
    !Array.isArray(data.sessions)
  ) {
    throw new Error('Saved rehabilitation data is invalid. Clear this app’s local data to start a fresh demo.');
  }
  return data;
}

export function writeRehabData(data, storage = window.localStorage) {
  storage.setItem(REHAB_STORAGE_KEY, JSON.stringify(data));
}

export function isAssignmentActive(assignment, date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const today = `${date.getFullYear()}-${month}-${day}`;
  return assignment.startDate <= today && assignment.endDate >= today;
}

export function summarizePatientProgress(data, patientId) {
  const assignments = data.assignments.filter((item) => item.patientId === patientId);
  const sessions = data.sessions.filter((item) => item.patientId === patientId);
  const completedSessions = sessions.filter((item) => item.status === 'completed');
  return {
    assignmentCount: assignments.length,
    sessionCount: sessions.length,
    completedCount: completedSessions.length,
    repetitions: completedSessions.reduce((total, item) => total + item.repetitions, 0),
    activeAssignments: assignments.filter((item) => isAssignmentActive(item)).length,
  };
}
