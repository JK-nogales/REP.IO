import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, CalendarDays, ClipboardList, History, UserRound } from 'lucide-react';
import Camera from './Camera.jsx';
import {
  DEMO_PATIENTS,
  REHAB_CONDITIONS,
  isAssignmentActive,
  readRehabData,
  summarizePatientProgress,
  writeRehabData,
} from '../utils/rehabilitation.js';

function localDateValue(date = new Date()) {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

function defaultAssignmentForm() {
  const startDate = localDateValue();
  const end = new Date();
  end.setDate(end.getDate() + 14);
  return {
    conditionId: 'lateral-ankle-sprain',
    phase: 'Early',
    exercise: 'squat',
    sets: '3',
    repetitions: '10',
    frequency: '3',
    instructions: '',
    therapistNotes: '',
    videoUrl: '',
    startDate,
    endDate: localDateValue(end),
  };
}

function exerciseLabel(exercise) {
  return exercise === 'pushup' ? 'Push-up' : 'Squat';
}

function conditionLabel(conditionId) {
  return REHAB_CONDITIONS.find((condition) => condition.id === conditionId)?.name ?? 'General exercise';
}

function selectedCondition(conditionId) {
  return REHAB_CONDITIONS.find((condition) => condition.id === conditionId) ?? REHAB_CONDITIONS[0];
}

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function Rehabilitation() {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [role, setRole] = useState('patient');
  const [patientId, setPatientId] = useState(DEMO_PATIENTS[0].id);
  const [assignmentForm, setAssignmentForm] = useState(defaultAssignmentForm);
  const [activeSession, setActiveSession] = useState(null);
  const [repetitions, setRepetitions] = useState('0');
  const [setsCompleted, setSetsCompleted] = useState('0');
  const [durationMinutes, setDurationMinutes] = useState('10');
  const [pain, setPain] = useState('0');
  const [difficulty, setDifficulty] = useState('3');
  const [sessionNotes, setSessionNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [selectedExample, setSelectedExample] = useState(null);

  useEffect(() => {
    try {
      setData(readRehabData());
    } catch (error) {
      setLoadError(error.message || 'Could not load rehabilitation data from this browser.');
    }
  }, []);

  const patient = data?.patients.find((item) => item.id === patientId);
  const patientAssignments = useMemo(
    () => data?.assignments.filter((item) => item.patientId === patientId) ?? [],
    [data, patientId],
  );
  const patientSessions = useMemo(
    () => (data?.sessions.filter((item) => item.patientId === patientId) ?? [])
      .sort((first, second) => second.sessionDate.localeCompare(first.sessionDate)),
    [data, patientId],
  );
  const activeAssignments = patientAssignments.filter((item) => isAssignmentActive(item));
  const progress = data ? summarizePatientProgress(data, patientId) : null;
  const handleRepUpdate = useCallback((counts) => {
    if (activeSession) {
      const count = counts?.[activeSession.exercise];
      if (Number.isFinite(count)) setRepetitions(String(count));
    }
  }, [activeSession]);
  const assignmentCondition = selectedCondition(assignmentForm.conditionId);
  const selectedPhases = assignmentCondition.phases;

  useEffect(() => {
    if (!selectedExample) return undefined;
    function closeOnEscape(event) {
      if (event.key === 'Escape') setSelectedExample(null);
    }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [selectedExample]);
  const weeklySessions = patientSessions.filter((session) => (
    session.status === 'completed' &&
    Date.now() - new Date(session.sessionDate).getTime() <= 7 * 24 * 60 * 60 * 1000
  )).length;
  const weeklyTarget = activeAssignments.reduce((total, item) => total + item.frequency, 0);

  function persist(nextData) {
    try {
      writeRehabData(nextData);
      setData(nextData);
      setSaveError('');
      return true;
    } catch (error) {
      setSaveError(error.message || 'Could not save changes in this browser.');
      return false;
    }
  }

  function createAssignment(event) {
    event.preventDefault();
    const assignment = {
      id: crypto.randomUUID(),
      patientId,
      therapistId: 'demo-therapist',
      conditionId: assignmentForm.conditionId,
      conditionName: assignmentCondition.name,
      phase: assignmentForm.phase,
      exercise: assignmentForm.exercise,
      sets: Number(assignmentForm.sets),
      repetitions: Number(assignmentForm.repetitions),
      frequency: Number(assignmentForm.frequency),
      instructions: assignmentForm.instructions.trim(),
      therapistNotes: assignmentForm.therapistNotes.trim(),
      videoUrl: assignmentForm.videoUrl.trim(),
      startDate: assignmentForm.startDate,
      endDate: assignmentForm.endDate,
      createdAt: new Date().toISOString(),
    };
    if (assignment.endDate < assignment.startDate) {
      setSaveError('The end date must be on or after the start date.');
      return;
    }
    if (persist({ ...data, assignments: [assignment, ...data.assignments] })) {
      setAssignmentForm(defaultAssignmentForm());
    }
  }

  function beginSession(assignment) {
    setActiveSession(assignment);
    setRepetitions('0');
    setSetsCompleted('0');
    setDurationMinutes('10');
    setPain('0');
    setDifficulty('3');
    setSessionNotes('');
    setFormError('');
  }

  function saveSession(status) {
    const reps = Number(repetitions);
    const sets = Number(setsCompleted);
    const duration = Number(durationMinutes);
    const painValue = Number(pain);
    const difficultyValue = Number(difficulty);
    if (
      !Number.isInteger(reps) || reps < 0 ||
      !Number.isInteger(sets) || sets < 0 ||
      !Number.isFinite(duration) || duration <= 0 ||
      !Number.isInteger(painValue) || painValue < 0 || painValue > 10 ||
      !Number.isInteger(difficultyValue) || difficultyValue < 1 || difficultyValue > 5
    ) {
      setFormError('Check repetitions, sets, duration, pain, and difficulty values.');
      return;
    }
    if (status === 'completed' && (sets < activeSession.sets || reps === 0)) {
      setFormError(`To mark complete, log at least ${activeSession.sets} sets and one repetition.`);
      return;
    }

    const session = {
      id: crypto.randomUUID(),
      patientId,
      assignmentId: activeSession.id,
      therapistAssignmentId: activeSession.therapistId,
      exercise: activeSession.exercise,
      repetitions: reps,
      setsCompleted: sets,
      sessionDate: new Date().toISOString(),
      durationMinutes: duration,
      pain: painValue,
      difficulty: difficultyValue,
      status,
      notes: sessionNotes.trim(),
    };
    if (persist({ ...data, sessions: [session, ...data.sessions] })) {
      setActiveSession(null);
    }
  }

  if (loadError) {
    return <section className="rehab-page"><p className="error-message" role="alert">{loadError}</p></section>;
  }
  if (!data) return <section className="rehab-page"><p className="rehab-loading">Loading local rehabilitation workspace…</p></section>;

  return (
    <section className="rehab-page" aria-label="Rehabilitation workspace">
      <div className="rehab-heading">
        <div>
          <span className="eyebrow">REHABILITATION WORKSPACE</span>
          <h1>Care, with a clear record.</h1>
          <p>Local prototype for exercise plans, session logs, and progress review.</p>
        </div>
        <div className="role-switch" role="group" aria-label="Choose demo role">
          <button type="button" className={role === 'patient' ? 'is-selected' : ''} aria-pressed={role === 'patient'} onClick={() => {
            setRole('patient');
            setActiveSession(null);
          }}>Patient</button>
          <button type="button" className={role === 'therapist' ? 'is-selected' : ''} aria-pressed={role === 'therapist'} onClick={() => {
            setRole('therapist');
            setActiveSession(null);
          }}>Therapist / PT</button>
        </div>
      </div>

      <div className="rehab-local-notice">
        <UserRound size={15} />
        <span>Demo accounts only. Assignments and session records stay in this browser; this is not authentication or clinical advice.</span>
      </div>

      <section className="rehab-card rehab-condition-library" aria-labelledby="rehab-condition-library-title">
        <div className="rehab-section-heading">
          <div>
            <span className="eyebrow">REFERENCE LIBRARY</span>
            <h2 id="rehab-condition-library-title">Rehabilitation exercise categories</h2>
          </div>
          <ClipboardList size={19} />
        </div>
        <p className="rehab-library-caveat">
          Guidance only. Doses, timelines, and progression criteria must be set or approved by the supervising PT or physician.
          Camera tracking is limited to supported exercises; isometric holds and range-of-motion drills are not automatically verified.
        </p>
        <div className="rehab-condition-grid">
          {REHAB_CONDITIONS.map((condition) => (
            <article className="rehab-condition-card" key={condition.id}>
              <div className="rehab-condition-title">
                <h3>{condition.name}</h3>
                {condition.requiresSupervision && <span>Surgeon/PT-led</span>}
              </div>
              <p className="rehab-condition-evidence">{condition.evidence}</p>
              <div className="rehab-phase-list">
                {condition.phases.map((phase) => {
                  const examples = phase.exercises.filter((exercise) => typeof exercise !== 'string');
                  const otherExercises = phase.exercises.filter((exercise) => typeof exercise === 'string');
                  return (
                    <details className="rehab-phase" key={phase.name}>
                      <summary><strong>{phase.name}</strong></summary>
                      <div className="rehab-phase-content">
                        {examples.length > 0 ? (
                          <>
                            <div className="rehab-example-grid">
                              {examples.map((exercise) => (
                                <button
                                  className="rehab-example-button"
                                  type="button"
                                  key={exercise.name}
                                  onClick={() => setSelectedExample(exercise)}
                                  aria-label={`View example: ${exercise.name}`}
                                >
                                  <img src={exercise.image} alt="" loading="lazy" />
                                  <span>{exercise.name}</span>
                                </button>
                              ))}
                            </div>
                            {otherExercises.length > 0 && (
                              <div className="rehab-exercise-list">
                                {otherExercises.map((exercise) => (
                                  <span className="rehab-exercise-text" key={exercise}>{exercise}</span>
                                ))}
                              </div>
                            )}
                          </>
                        ) : (
                          <span>{otherExercises.join(' · ')}</span>
                        )}
                      </div>
                    </details>
                  );
                })}
              </div>
              {condition.cameraTrackable.length > 0 && (
                <p className="rehab-camera-support">
                  Camera-trackable candidates: {condition.cameraTrackable.join(', ')}
                </p>
              )}
            </article>
          ))}
        </div>
      </section>
      {selectedExample && (
        <div
          className="rehab-example-backdrop"
          role="presentation"
          onClick={(event) => {
            if (event.target === event.currentTarget) setSelectedExample(null);
          }}
        >
          <section
            className="rehab-example-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="rehab-example-title"
          >
            <button
              type="button"
              className="rehab-example-close"
              onClick={() => setSelectedExample(null)}
              aria-label="Close exercise example"
            >
              ×
            </button>
            <span className="eyebrow">EXERCISE EXAMPLE</span>
            <h2 id="rehab-example-title">{selectedExample.name}</h2>
            <img src={selectedExample.image} alt={selectedExample.alt} />
            <p>{selectedExample.instructions}</p>
            <p className="rehab-example-disclaimer">
              Demonstration only—not a prescribed exercise dose or substitute for PT guidance.
            </p>
          </section>
        </div>
      )}

      <div className="rehab-patient-bar">
        <label htmlFor="rehab-patient">{
          role === 'therapist' ? 'Selected patient' : 'Patient account'
        }</label>
        <select id="rehab-patient" value={patientId} onChange={(event) => {
          setPatientId(event.target.value);
          setActiveSession(null);
        }}>
          {data.patients.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
        </select>
        <span>{patient?.name}</span>
      </div>

      {saveError && <p className="error-message rehab-error" role="alert">{saveError}</p>}

      {activeSession ? (
        <div className="rehab-session-layout">
          <div className="rehab-session-main">
            <div className="rehab-section-heading">
              <div><span className="eyebrow">PATIENT SESSION</span><h2>{exerciseLabel(activeSession.exercise)}</h2></div>
              <button type="button" className="text-button" onClick={() => setActiveSession(null)}>Exit session</button>
            </div>
            <p className="rehab-instructions">{activeSession.instructions || 'Follow the assigned routine at a comfortable pace.'}</p>
            <Camera onRepUpdate={handleRepUpdate} />
          </div>
          <form className="rehab-session-form" onSubmit={(event) => event.preventDefault()}>
            <span className="eyebrow">SESSION RECORD</span>
            <h2>Log today’s work</h2>
            <p className="rehab-form-hint">Tracker count is a starting point; review and correct it before saving.</p>
            <label>Repetitions <input type="number" min="0" step="1" value={repetitions} onChange={(event) => setRepetitions(event.target.value)} /></label>
            <label>Sets completed <input type="number" min="0" step="1" value={setsCompleted} onChange={(event) => setSetsCompleted(event.target.value)} /></label>
            <p className="rehab-target">Plan: {activeSession.sets} sets × {activeSession.repetitions} reps</p>
            <label>Duration (minutes) <input type="number" min="1" step="1" value={durationMinutes} onChange={(event) => setDurationMinutes(event.target.value)} /></label>
            <label>Pain after session (0–10) <input type="number" min="0" max="10" step="1" value={pain} onChange={(event) => setPain(event.target.value)} /></label>
            <label>Difficulty (1 easy – 5 hard)
              <select value={difficulty} onChange={(event) => setDifficulty(event.target.value)}>
                {[1, 2, 3, 4, 5].map((value) => <option value={value} key={value}>{value}</option>)}
              </select>
            </label>
            <label>Notes <textarea rows="3" value={sessionNotes} onChange={(event) => setSessionNotes(event.target.value)} placeholder="Optional feedback for your therapist" /></label>
            {formError && <p className="error-message" role="alert">{formError}</p>}
            <button type="button" className="primary-button" onClick={() => saveSession('completed')}>Save completed session</button>
            <button type="button" className="secondary-button" onClick={() => saveSession('unfinished')}>Save as unfinished</button>
          </form>
        </div>
      ) : (
        <>
          <div className="rehab-metrics">
            <article><span>Active plans</span><strong>{progress.activeAssignments}</strong></article>
            <article><span>Sessions logged</span><strong>{progress.sessionCount}</strong></article>
            <article><span>Completed repetitions</span><strong>{progress.repetitions}</strong></article>
            <article><span>Weekly adherence</span><strong>{weeklySessions}/{weeklyTarget}</strong><small>completed / planned sessions · last 7 days</small></article>
          </div>

          {role === 'therapist' && (
            <div className="rehab-columns">
              <form className="rehab-card rehab-assignment-form" onSubmit={createAssignment}>
                <div className="rehab-section-heading">
                  <div><span className="eyebrow">NEW ROUTINE</span><h2>Assign an exercise plan</h2></div>
                  <ClipboardList size={19} />
                </div>
                <label>Condition / injury
                  <select
                    value={assignmentForm.conditionId}
                    onChange={(event) => {
                      const nextCondition = selectedCondition(event.target.value);
                      setAssignmentForm({
                        ...assignmentForm,
                        conditionId: event.target.value,
                        phase: nextCondition.phases[0].name,
                      });
                    }}
                  >
                    {REHAB_CONDITIONS.map((condition) => (
                      <option value={condition.id} key={condition.id}>{condition.name}</option>
                    ))}
                  </select>
                </label>
                {assignmentCondition.requiresSupervision && (
                  <p className="rehab-supervision-note">This injury requires surgeon- and PT-led progression.</p>
                )}
                <div className="rehab-form-grid">
                  <label>Progression phase
                    <select
                      value={assignmentForm.phase}
                      onChange={(event) => setAssignmentForm({ ...assignmentForm, phase: event.target.value })}
                    >
                      {selectedPhases.map((phase) => (
                        <option value={phase.name} key={phase.name}>{phase.name}</option>
                      ))}
                    </select>
                  </label>
                  <label>Tracked exercise
                    <select value={assignmentForm.exercise} onChange={(event) => setAssignmentForm({ ...assignmentForm, exercise: event.target.value })}>
                      <option value="squat">Squat</option>
                      <option value="pushup">Push-up</option>
                    </select>
                  </label>
                </div>
                <div className="rehab-form-grid">
                  <label>Sets <input required type="number" min="1" max="20" value={assignmentForm.sets} onChange={(event) => setAssignmentForm({ ...assignmentForm, sets: event.target.value })} /></label>
                  <label>Repetitions / set <input required type="number" min="1" max="100" value={assignmentForm.repetitions} onChange={(event) => setAssignmentForm({ ...assignmentForm, repetitions: event.target.value })} /></label>
                </div>
                <label>Frequency
                  <select value={assignmentForm.frequency} onChange={(event) => setAssignmentForm({ ...assignmentForm, frequency: event.target.value })}>
                    <option value="1">1 session / week</option>
                    <option value="2">2 sessions / week</option>
                    <option value="3">3 sessions / week</option>
                    <option value="5">5 sessions / week</option>
                    <option value="7">Daily</option>
                  </select>
                </label>
                <div className="rehab-form-grid">
                  <label>Start date <input required type="date" value={assignmentForm.startDate} onChange={(event) => setAssignmentForm({ ...assignmentForm, startDate: event.target.value })} /></label>
                  <label>End date <input required type="date" min={assignmentForm.startDate} value={assignmentForm.endDate} onChange={(event) => setAssignmentForm({ ...assignmentForm, endDate: event.target.value })} /></label>
                </div>
                <label>Patient instructions <textarea required rows="3" value={assignmentForm.instructions} onChange={(event) => setAssignmentForm({ ...assignmentForm, instructions: event.target.value })} placeholder="Describe the routine and any setup guidance" /></label>
                <label>Therapist notes <textarea rows="2" value={assignmentForm.therapistNotes} onChange={(event) => setAssignmentForm({ ...assignmentForm, therapistNotes: event.target.value })} placeholder="Private notes for this demo workspace" /></label>
                <label>Example video URL (optional)
                  <input
                    type="url"
                    value={assignmentForm.videoUrl}
                    onChange={(event) => setAssignmentForm({ ...assignmentForm, videoUrl: event.target.value })}
                    placeholder="https://licensed-example-video-link"
                  />
                </label>
                <button className="primary-button" type="submit">Assign routine to {patient?.name}</button>
              </form>

              <section className="rehab-card">
                <div className="rehab-section-heading">
                  <div><span className="eyebrow">PATIENT OVERVIEW</span><h2>Adherence & progress</h2></div>
                  <Activity size={19} />
                </div>
                <p className="rehab-progress-copy">
                  {weeklySessions} of {weeklyTarget} planned weekly sessions completed in the last 7 days.
                </p>
                <div className="rehab-progress-track" role="progressbar" aria-label="Weekly session adherence" aria-valuemin="0" aria-valuemax={Math.max(weeklyTarget, 1)} aria-valuenow={weeklySessions}>
                  <span style={{ width: `${weeklyTarget ? Math.min(100, weeklySessions / weeklyTarget * 100) : 0}%` }} />
                </div>
                <p className="rehab-progress-copy">{progress.repetitions} repetitions across {progress.completedCount} completed sessions.</p>
                <div className="rehab-plan-list">
                  {patientAssignments.length ? patientAssignments.map((assignment) => (
                    <article className="rehab-plan-item" key={assignment.id}>
                      <div><strong>{exerciseLabel(assignment.exercise)}</strong><span>{assignment.sets} × {assignment.repetitions} · {assignment.frequency}× weekly</span></div>
                      <small>{assignment.conditionName || conditionLabel(assignment.conditionId)} · {assignment.phase || 'General phase'}</small>
                      <small>{isAssignmentActive(assignment) ? 'Active' : 'Outside dates'} · {formatDate(assignment.startDate)} – {formatDate(assignment.endDate)}</small>
                      {assignment.therapistNotes && <p className="rehab-therapist-note"><strong>PT notes:</strong> {assignment.therapistNotes}</p>}
                    </article>
                  )) : <p className="rehab-empty">No routines assigned yet. Create the first plan for this patient.</p>}
                </div>
              </section>
            </div>
          )}

          {role === 'patient' && (
            <section className="rehab-card">
              <div className="rehab-section-heading">
                <div><span className="eyebrow">YOUR ROUTINES</span><h2>Assigned exercises</h2></div>
                <CalendarDays size={19} />
              </div>
              <div className="rehab-plan-list">
                {activeAssignments.length ? activeAssignments.map((assignment) => (
                  <article className="rehab-patient-plan" key={assignment.id}>
                    <div className="rehab-section-heading">
                      <div><span className="eyebrow">ACTIVE THROUGH {formatDate(assignment.endDate)}</span><h3>{exerciseLabel(assignment.exercise)}</h3></div>
                      <span className="rehab-plan-frequency">{assignment.frequency}× / week</span>
                    </div>
                    <p className="rehab-condition-summary">
                      {assignment.conditionName || conditionLabel(assignment.conditionId)} · {assignment.phase || 'General phase'}
                    </p>
                    <p className="rehab-plan-target">{assignment.sets} sets · {assignment.repetitions} repetitions per set</p>
                    <p className="rehab-instructions">{assignment.instructions}</p>
                    {assignment.videoUrl && (
                      <a className="rehab-video-link" href={assignment.videoUrl} target="_blank" rel="noreferrer">
                        Open assigned example video
                      </a>
                    )}
                    <button className="primary-button" type="button" onClick={() => beginSession(assignment)}>Start session</button>
                  </article>
                )) : <p className="rehab-empty">There are no active routines for this account yet. Switch to Therapist / PT to create a demo assignment.</p>}
              </div>
            </section>
          )}

          <section className="rehab-card rehab-history">
            <div className="rehab-section-heading">
              <div><span className="eyebrow">{role === 'therapist' ? 'REVIEW' : 'YOUR RECORD'}</span><h2>Session history · {patient?.name}</h2></div>
              <History size={19} />
            </div>
            {patientSessions.length ? (
              <div className="rehab-history-list">
                {patientSessions.map((session) => (
                  <article className="rehab-history-row" key={session.id}>
                    <div><strong>{exerciseLabel(session.exercise)}</strong><span>{formatDate(session.sessionDate)} · {session.durationMinutes} min</span></div>
                    <div><strong>{session.repetitions} reps</strong><span>{session.setsCompleted} sets · pain {session.pain}/10 · difficulty {session.difficulty}/5</span></div>
                    <span className={`session-status ${session.status}`}>{session.status}</span>
                    {role === 'therapist' && session.notes && <p>{session.notes}</p>}
                  </article>
                ))}
              </div>
            ) : <p className="rehab-empty">Completed and unfinished sessions will appear here.</p>}
            {role === 'therapist' && (
              <p className="rehab-history-count">{progress.completedCount} completed · {progress.sessionCount - progress.completedCount} unfinished · {progress.repetitions} repetitions total</p>
            )}
          </section>
        </>
      )}
    </section>
  );
}
