// The screen after a lesson: a "Solved" stamp, the message, and what the lesson taught.
// Lessons are practice, so there are no stars here.
import { encrypt } from '../game/ciphers.js';
import { PigpenText } from './PigpenGlyph.jsx';

export function LessonWin({ lesson, onNext, onMap }) {
  return (
    <section className="win">
      <p className="level-title">
        <span className="level-heading">{`Lesson ${lesson.number}`}</span>
        <span className="level-category">{lesson.category}</span>
      </p>
      <div className="win-top">
        <h2 className="win-stamp pencil">Solved</h2>
      </div>
      <p className="win-message pencil">{lesson.plaintext}</p>
      {/* Shapes are drawn. Anything else is typed in uppercase, the same as the coded letters on the worksheet. */}
      {lesson.cipher === 'pigpen' ? (
        <PigpenText text={lesson.plaintext} />
      ) : (
        <p className="win-coded" translate="no">{encrypt(lesson).toUpperCase()}</p>
      )}
      <p className="win-cipher">{lesson.learned}</p>
      <div className="win-actions">
        <button type="button" className="button" onClick={onNext}>
          Next
        </button>
        <button type="button" className="link-button" onClick={onMap}>
          Back to map
        </button>
      </div>
    </section>
  );
}
