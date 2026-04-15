import { useEffect, useMemo, useState } from 'react'
import {
  examQuestions,
  flashcards,
  forumThreads,
  glossaryTerms,
  instructor,
  mistakeClinic,
  modules,
  projectTemplates,
  roadmapSteps,
  sequenceChallenge,
} from './data/modules'

const navItems = [
  { href: '#/dashboard', label: 'Dashboard' },
  { href: '#/roadmap', label: 'Roadmap' },
  { href: '#/lessons/mvc-basics', label: 'Lessons' },
  { href: '#/playground', label: 'Playground' },
  { href: '#/route-lab', label: 'Route Lab' },
  { href: '#/flashcards', label: 'Flashcards' },
  { href: '#/glossary', label: 'Glossary' },
  { href: '#/projects', label: 'Projects' },
  { href: '#/mistakes', label: 'Mistakes' },
  { href: '#/exam', label: 'Exam Room' },
  { href: '#/forum', label: 'Forum' },
]

const defaultProgress = {
  completed: [],
  answers: {},
  lastLesson: 'mvc-basics',
}

function getRoute() {
  const hash = window.location.hash || '#/dashboard'
  const parts = hash.replace('#/', '').split('/')
  return {
    page: parts[0] || 'dashboard',
    slug: parts[1] || '',
  }
}

function App() {
  const [route, setRoute] = useState(getRoute)
  const [progress, setProgress] = useState(() => {
    try {
      return { ...defaultProgress, ...JSON.parse(localStorage.getItem('mvc-progress')) }
    } catch {
      return defaultProgress
    }
  })

  useEffect(() => {
    const onHashChange = () => setRoute(getRoute())
    window.addEventListener('hashchange', onHashChange)
    if (!window.location.hash) {
      window.location.hash = '#/dashboard'
    }
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    localStorage.setItem('mvc-progress', JSON.stringify(progress))
  }, [progress])

  const completedCount = progress.completed.length
  const percent = Math.round((completedCount / modules.length) * 100)
  const xp = completedCount * 120 + Object.keys(progress.answers).length * 15

  const markComplete = (slug) => {
    setProgress((current) => ({
      ...current,
      lastLesson: slug,
      completed: current.completed.includes(slug)
        ? current.completed
        : [...current.completed, slug],
    }))
  }

  const saveAnswer = (key, value) => {
    setProgress((current) => ({
      ...current,
      answers: {
        ...current.answers,
        [key]: value,
      },
    }))
  }

  return (
    <div className="app-shell">
      <Sidebar
        route={route}
        percent={percent}
        xp={xp}
        completed={progress.completed}
      />
      <main className="page-stage">
        <TopBar route={route} />
        <PageSwitch
          route={route}
          progress={progress}
          percent={percent}
          xp={xp}
          markComplete={markComplete}
          saveAnswer={saveAnswer}
        />
      </main>
    </div>
  )
}

function Sidebar({ route, percent, xp, completed }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#/dashboard" aria-label="MVC Coach home">
        <span className="brand-mark">MVC</span>
        <span>
          <strong>Exam Coach</strong>
          <small>{instructor}</small>
        </span>
      </a>

      <nav className="main-nav" aria-label="Main navigation">
        {navItems.map((item) => (
          <a
            key={item.href}
            className={isActive(item.href, route) ? 'active' : ''}
            href={item.href}
          >
            {item.label}
          </a>
        ))}
      </nav>

      <div className="sidebar-progress">
        <span>Course progress</span>
        <strong>{percent}%</strong>
        <ProgressBar value={percent} />
        <small>{xp} XP earned</small>
      </div>

      <div className="module-jump">
        <span>Modules</span>
        {modules.map((module) => (
          <a
            key={module.slug}
            className={route.slug === module.slug ? 'active' : ''}
            href={`#/lessons/${module.slug}`}
          >
            <span>{module.shortTitle}</span>
            {completed.includes(module.slug) && <b>Done</b>}
          </a>
        ))}
      </div>
    </aside>
  )
}

function TopBar({ route }) {
  const label = route.page === 'lessons' ? 'Lesson workspace' : titleForRoute(route.page)

  return (
    <header className="topbar">
      <div>
        <span className="eyebrow">ASP.NET Core MVC</span>
        <h1>{label}</h1>
      </div>
      <a className="quiet-link" href="#/forum">Ask a question</a>
    </header>
  )
}

function PageSwitch({ route, progress, percent, xp, markComplete, saveAnswer }) {
  if (route.page === 'lessons') {
    const module = modules.find((item) => item.slug === route.slug) || modules[0]
    return (
      <LessonPage
        key={module.slug}
        module={module}
        progress={progress}
        markComplete={markComplete}
        saveAnswer={saveAnswer}
      />
    )
  }

  if (route.page === 'playground') return <PlaygroundPage />
  if (route.page === 'route-lab') return <RouteLabPage />
  if (route.page === 'roadmap') return <RoadmapPage />
  if (route.page === 'flashcards') {
    return <FlashcardsPage progress={progress} saveAnswer={saveAnswer} />
  }
  if (route.page === 'glossary') return <GlossaryPage />
  if (route.page === 'projects') return <ProjectsPage />
  if (route.page === 'mistakes') return <MistakeClinicPage progress={progress} saveAnswer={saveAnswer} />
  if (route.page === 'exam') {
    return <ExamPage progress={progress} percent={percent} saveAnswer={saveAnswer} />
  }
  if (route.page === 'forum') return <ForumPage />

  return <Dashboard progress={progress} percent={percent} xp={xp} />
}

function Dashboard({ progress, percent, xp }) {
  const [query, setQuery] = useState('')
  const filtered = modules.filter((module) =>
    `${module.title} ${module.summary} ${module.goals.join(' ')}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  )
  const nextModule =
    modules.find((module) => !progress.completed.includes(module.slug)) || modules[0]

  return (
    <section className="dashboard page-enter">
      <div className="dashboard-grid">
        <section className="intro-panel">
          <span className="eyebrow">Taught by {instructor}</span>
          <h2>Learn MVC like you will be asked about it.</h2>
          <p>
            Short explanations, real controller code, routing practice, bug drills,
            flashcards, project builders, and exam questions in one place.
          </p>
          <div className="action-row">
            <a className="primary-button" href={`#/lessons/${progress.lastLesson || nextModule.slug}`}>
              Continue learning
            </a>
            <a className="secondary-button" href="#/route-lab">Open route lab</a>
            <a className="secondary-button" href="#/roadmap">See roadmap</a>
          </div>
        </section>

        <section className="stats-strip" aria-label="Course stats">
          <Stat label="Progress" value={`${percent}%`} />
          <Stat label="XP" value={xp} />
          <Stat label="Ready" value={percent >= 80 ? 'Yes' : 'Soon'} />
        </section>
      </div>

      <section className="search-band">
        <div>
          <h2>Course modules</h2>
          <p>Read like an article, then practice immediately.</p>
        </div>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search routing, validation, tag helpers..."
          aria-label="Search modules"
        />
      </section>

      <div className="module-grid">
        {filtered.map((module, index) => (
          <a
            className="module-card lift"
            key={module.slug}
            href={`#/lessons/${module.slug}`}
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <span>{module.level}</span>
            <h3>{module.title}</h3>
            <p>{module.summary}</p>
            <small>{module.duration}</small>
          </a>
        ))}
      </div>

      <section className="feature-grid">
        <a className="feature-tile glow-card" href="#/flashcards">
          <span>Memory</span>
          <h3>Flip flashcards</h3>
          <p>Drill definitions until the MVC vocabulary feels automatic.</p>
        </a>
        <a className="feature-tile glow-card" href="#/projects">
          <span>Build</span>
          <h3>Generate a CRUD plan</h3>
          <p>Choose an entity and see the controller, views, and route shape.</p>
        </a>
        <a className="feature-tile glow-card" href="#/mistakes">
          <span>Debug</span>
          <h3>Diagnose common bugs</h3>
          <p>Practice symptoms, causes, and fixes like an exam scenario.</p>
        </a>
      </section>
    </section>
  )
}

function LessonPage({ module, progress, markComplete, saveAnswer }) {
  const [activeTab, setActiveTab] = useState('lesson')
  const completed = progress.completed.includes(module.slug)
  const index = modules.findIndex((item) => item.slug === module.slug)
  const previous = modules[index - 1]
  const next = modules[index + 1]

  return (
    <article className="lesson-layout page-enter">
      <aside className="lesson-index">
        <strong>In this lesson</strong>
        {['lesson', 'practice', 'quiz'].map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? 'active' : ''}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </aside>

      <section className="article">
        <div className="article-heading">
          <span className="eyebrow">{module.level} - {module.duration}</span>
          <h2>{module.title}</h2>
          <p>{module.summary}</p>
        </div>

        {activeTab === 'lesson' && (
          <div className="stack">
            <section className="article-section">
              <h3>Explanation</h3>
              <p>{module.explanation}</p>
              <ul className="goal-list">
                {module.goals.map((goal) => (
                  <li key={goal}>{goal}</li>
                ))}
              </ul>
            </section>

            <MvcFlow steps={module.diagram} />

            <section className="article-section">
              <h3>{module.codeTitle}</h3>
              <CodeBlock code={module.code} />
            </section>

            <TwoColumn
              leftTitle="Common mistakes"
              leftItems={module.commonMistakes}
              rightTitle="Exam traps"
              rightItems={module.examTraps}
            />
          </div>
        )}

        {activeTab === 'practice' && (
          <div className="stack">
            <CodePlayground key={module.slug} module={module} />
            <PredictOutput
              module={module}
              saved={progress.answers[`${module.slug}-predict`]}
              saveAnswer={saveAnswer}
            />
            <FixBugChallenge module={module} />
            {module.slug === 'forms-binding' && <FormSimulator />}
          </div>
        )}

        {activeTab === 'quiz' && (
          <div className="stack">
            <QuizPanel
              module={module}
              progress={progress}
              saveAnswer={saveAnswer}
            />
            <button className="primary-button fit" onClick={() => markComplete(module.slug)}>
              {completed ? 'Completed' : 'Mark lesson complete'}
            </button>
          </div>
        )}

        <footer className="lesson-footer">
          {previous ? (
            <a className="secondary-button" href={`#/lessons/${previous.slug}`}>
              Previous: {previous.shortTitle}
            </a>
          ) : (
            <span />
          )}
          {next ? (
            <a className="primary-button" href={`#/lessons/${next.slug}`}>
              Next: {next.shortTitle}
            </a>
          ) : (
            <a className="primary-button" href="#/exam">Go to exam room</a>
          )}
        </footer>
      </section>
    </article>
  )
}

function PlaygroundPage() {
  const [selectedSlug, setSelectedSlug] = useState(modules[0].slug)
  const selected = modules.find((module) => module.slug === selectedSlug) || modules[0]
  const [code, setCode] = useState(selected.exercise.starter)
  const [result, setResult] = useState('')

  const selectModule = (slug) => {
    const next = modules.find((module) => module.slug === slug) || modules[0]
    setSelectedSlug(slug)
    setCode(next.exercise.starter)
    setResult('')
  }

  const runPractice = () => {
    const hasReturn = code.includes('return')
    const hasStudent = code.toLowerCase().includes('student')
    setResult(
      hasReturn && hasStudent
        ? 'Looks close. You used a Student flow and returned a result.'
        : 'Check the action shape. Most MVC examples here need a Student and a return statement.',
    )
  }

  return (
    <section className="tool-page page-enter">
      <div className="tool-heading">
        <span className="eyebrow">Editable practice</span>
        <h2>Code Playground</h2>
        <p>Try small controller, Razor, and route exercises without leaving the course.</p>
      </div>

      <div className="workspace-grid">
        <section className="control-panel">
          <label>
            Choose a module
            <select value={selectedSlug} onChange={(event) => selectModule(event.target.value)}>
              {modules.map((module) => (
                <option value={module.slug} key={module.slug}>
                  {module.title}
                </option>
              ))}
            </select>
          </label>
          <p>{selected.exercise.prompt}</p>
          <button className="secondary-button fit" onClick={() => setCode(selected.exercise.solution)}>
            Show solution
          </button>
        </section>

        <section className="editor-panel">
          <textarea value={code} onChange={(event) => setCode(event.target.value)} />
          <div className="action-row">
            <button className="primary-button" onClick={runPractice}>Check code</button>
            <button className="secondary-button" onClick={() => setCode(selected.exercise.starter)}>
              Reset
            </button>
          </div>
          {result && <div className="result-note">{result}</div>}
        </section>
      </div>
    </section>
  )
}

function RouteLabPage() {
  const [url, setUrl] = useState('/Students/Details/2')
  const result = useMemo(() => analyzeRoute(url), [url])
  const [controllerGuess, setControllerGuess] = useState('')
  const [actionGuess, setActionGuess] = useState('')
  const guessCorrect =
    controllerGuess.trim().toLowerCase() === result.controller.toLowerCase() &&
    actionGuess.trim().toLowerCase() === result.action.toLowerCase()

  return (
    <section className="tool-page page-enter">
      <div className="tool-heading">
        <span className="eyebrow">Interactive routing</span>
        <h2>Route Lab</h2>
        <p>Type a URL and trace how MVC reads controller, action, and parameters.</p>
      </div>

      <div className="route-lab">
        <section className="control-panel">
          <label>
            Request URL
            <input value={url} onChange={(event) => setUrl(event.target.value)} />
          </label>
          <div className="preset-row">
            {['/Students', '/Students/Details/2', '/Students/Details/abc', '/Details/1'].map((preset) => (
              <button key={preset} onClick={() => setUrl(preset)}>{preset}</button>
            ))}
          </div>
        </section>

        <section className="route-result">
          <RouteStep label="URL" value={result.normalized} active />
          <RouteStep label="Controller" value={result.controller} active={result.matched} />
          <RouteStep label="Action" value={result.action} active={result.matched} />
          <RouteStep label="Parameter" value={result.id || 'none'} active={Boolean(result.id)} />
          <div className={`verdict ${result.matched ? 'good' : 'bad'}`}>{result.message}</div>
        </section>
      </div>

      <section className="article-section challenge-panel">
        <div>
          <span className="eyebrow">Predict first</span>
          <h3>Before looking at the result, guess the route values.</h3>
        </div>
        <div className="form-sim">
          <input
            value={controllerGuess}
            onChange={(event) => setControllerGuess(event.target.value)}
            placeholder="Controller"
          />
          <input
            value={actionGuess}
            onChange={(event) => setActionGuess(event.target.value)}
            placeholder="Action"
          />
        </div>
        <div className={`verdict ${guessCorrect ? 'good' : 'bad'}`}>
          {guessCorrect ? 'Correct. You can read the URL shape.' : 'Try matching the URL segments to {controller}/{action}/{id?}.'}
        </div>
      </section>
    </section>
  )
}

function RoadmapPage() {
  return (
    <section className="tool-page page-enter">
      <div className="tool-heading">
        <span className="eyebrow">Study path</span>
        <h2>From URL confusion to full CRUD.</h2>
        <p>Move through the same mental sequence you should use in class, homework, and the exam.</p>
      </div>

      <div className="roadmap">
        {roadmapSteps.map((step, index) => (
          <article className="roadmap-step glow-card" key={step.title}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <h3>{step.title}</h3>
            <p>{step.detail}</p>
            <small>{step.checkpoint}</small>
          </article>
        ))}
      </div>

      <SequenceGame />
    </section>
  )
}

function SequenceGame() {
  const [picked, setPicked] = useState([])
  const remaining = sequenceChallenge.filter((step) => !picked.includes(step))
  const solved = picked.length === sequenceChallenge.length &&
    picked.every((step, index) => step === sequenceChallenge[index])

  const addStep = (step) => {
    setPicked((current) => [...current, step])
  }

  return (
    <section className="article-section sequence-game">
      <div>
        <span className="eyebrow">Sequence game</span>
        <h3>Build the MVC request flow in the correct order.</h3>
      </div>
      <div className="sequence-columns">
        <div>
          <strong>Available steps</strong>
          <div className="pill-bank">
            {remaining.map((step) => (
              <button key={step} onClick={() => addStep(step)}>{step}</button>
            ))}
          </div>
        </div>
        <div>
          <strong>Your flow</strong>
          <div className="drop-lane">
            {picked.map((step, index) => (
              <button key={step} onClick={() => setPicked((current) => current.filter((item) => item !== step))}>
                {index + 1}. {step}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={`verdict ${solved ? 'good' : 'bad'}`}>
        {solved ? 'Perfect flow. That is the MVC pipeline.' : 'Click steps in order. Click a chosen step to remove it.'}
      </div>
      <button className="secondary-button fit" onClick={() => setPicked([])}>Reset sequence</button>
    </section>
  )
}

function FlashcardsPage({ progress, saveAnswer }) {
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const card = flashcards[index]
  const confidence = progress.answers[`flashcard-${index}`] || 'not marked'

  const move = (direction) => {
    const next = (index + direction + flashcards.length) % flashcards.length
    setIndex(next)
    setFlipped(false)
  }

  return (
    <section className="tool-page page-enter">
      <div className="tool-heading">
        <span className="eyebrow">Active recall</span>
        <h2>Flashcards that make definitions stick.</h2>
        <p>Flip the card, mark your confidence, and keep the weak topics visible.</p>
      </div>

      <div className="flashcard-stage">
        <button className={`flashcard ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped((value) => !value)}>
          <span>{card.module}</span>
          <strong>{flipped ? card.back : card.front}</strong>
          <small>{flipped ? 'Click to see the prompt' : 'Click to reveal the answer'}</small>
        </button>
      </div>

      <div className="action-row">
        <button className="secondary-button" onClick={() => move(-1)}>Previous</button>
        <button className="secondary-button" onClick={() => move(1)}>Next</button>
        <button className="primary-button" onClick={() => saveAnswer(`flashcard-${index}`, 'confident')}>
          I know this
        </button>
        <button className="secondary-button" onClick={() => saveAnswer(`flashcard-${index}`, 'review')}>
          Review again
        </button>
      </div>
      <div className="result-note">Current card: {index + 1}/{flashcards.length}. Confidence: {confidence}.</div>
    </section>
  )
}

function GlossaryPage() {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(glossaryTerms[0].term)
  const current = glossaryTerms.find((term) => term.term === selected) || glossaryTerms[0]
  const filtered = glossaryTerms.filter((item) =>
    `${item.term} ${item.meaning} ${item.example}`.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <section className="tool-page page-enter">
      <div className="tool-heading">
        <span className="eyebrow">Reference</span>
        <h2>Glossary with examples you can test yourself on.</h2>
        <p>Search the terms, then use the matching drill to check whether you really know them.</p>
      </div>

      <section className="search-band">
        <div>
          <h3>MVC dictionary</h3>
          <p>Every term has a short meaning and a code-shaped example.</p>
        </div>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ModelState, route, action..." />
      </section>

      <div className="glossary-grid">
        <div className="term-list">
          {filtered.map((item) => (
            <button
              className={item.term === selected ? 'active' : ''}
              key={item.term}
              onClick={() => setSelected(item.term)}
            >
              {item.term}
            </button>
          ))}
        </div>
        <article className="article-section glossary-detail">
          <span className="eyebrow">Term</span>
          <h2>{current.term}</h2>
          <p>{current.meaning}</p>
          <CodeBlock code={current.example} compact />
        </article>
      </div>

      <MatchingDrill />
    </section>
  )
}

function MatchingDrill() {
  const [answers, setAnswers] = useState({})
  const score = glossaryTerms.reduce((total, item) => {
    return total + (answers[item.term] === item.meaning ? 1 : 0)
  }, 0)

  return (
    <section className="article-section">
      <div>
        <span className="eyebrow">Matching drill</span>
        <h3>Match each term to its meaning.</h3>
      </div>
      <div className="matching-grid">
        {glossaryTerms.map((item) => (
          <label key={item.term}>
            {item.term}
            <select
              value={answers[item.term] || ''}
              onChange={(event) => setAnswers((current) => ({ ...current, [item.term]: event.target.value }))}
            >
              <option value="">Choose meaning</option>
              {glossaryTerms.map((option) => (
                <option key={option.term} value={option.meaning}>{option.meaning}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="result-note">Score: {score}/{glossaryTerms.length}</div>
    </section>
  )
}

function ProjectsPage() {
  const [selectedEntity, setSelectedEntity] = useState(projectTemplates[0].entity)
  const [checked, setChecked] = useState([])
  const template = projectTemplates.find((item) => item.entity === selectedEntity) || projectTemplates[0]
  const modelCode = `public class ${template.entity}
{
${template.properties.map((property) => `    public string ${property} { get; set; }`).join('\n')}
}`
  const controllerCode = `public class ${template.controller} : Controller
{
    public IActionResult Index() => View();
    public IActionResult Details(int id) => View();
    public IActionResult Create() => View();

    [HttpPost]
    public IActionResult Create(${template.entity} ${template.entity.toLowerCase()})
    {
        return RedirectToAction("Index");
    }
}`

  const toggle = (item) => {
    setChecked((current) =>
      current.includes(item) ? current.filter((value) => value !== item) : [...current, item],
    )
  }

  return (
    <section className="tool-page page-enter">
      <div className="tool-heading">
        <span className="eyebrow">Project builder</span>
        <h2>Turn MVC theory into a CRUD app plan.</h2>
        <p>Pick an entity and generate the mental checklist before writing files in Visual Studio.</p>
      </div>

      <div className="workspace-grid">
        <section className="control-panel">
          <label>
            Entity
            <select value={selectedEntity} onChange={(event) => { setSelectedEntity(event.target.value); setChecked([]) }}>
              {projectTemplates.map((item) => (
                <option key={item.entity} value={item.entity}>{item.entity}</option>
              ))}
            </select>
          </label>
          <div className="checklist">
            {['Create model', 'Create controller', 'Create Index view', 'Create Details view', 'Create Create form', 'Add validation', 'Test route URLs'].map((item) => (
              <label key={item}>
                <input type="checkbox" checked={checked.includes(item)} onChange={() => toggle(item)} />
                {item}
              </label>
            ))}
          </div>
          <ProgressBar value={Math.round((checked.length / 7) * 100)} />
        </section>

        <section className="editor-panel">
          <h3>{template.entity} model</h3>
          <CodeBlock code={modelCode} />
          <h3>{template.controller}</h3>
          <CodeBlock code={controllerCode} />
        </section>
      </div>
    </section>
  )
}

function MistakeClinicPage({ progress, saveAnswer }) {
  return (
    <section className="tool-page page-enter">
      <div className="tool-heading">
        <span className="eyebrow">Debug training</span>
        <h2>Learn the bugs that show up in every MVC exam.</h2>
        <p>Read the symptom first, choose a cause, then reveal the fix.</p>
      </div>
      <div className="clinic-grid">
        {mistakeClinic.map((caseItem, index) => (
          <ClinicCase
            key={caseItem.symptom}
            caseItem={caseItem}
            selected={progress.answers[`clinic-${index}`]}
            onSelect={(value) => saveAnswer(`clinic-${index}`, value)}
          />
        ))}
      </div>
    </section>
  )
}

function ClinicCase({ caseItem, selected, onSelect }) {
  const [revealed, setRevealed] = useState(false)
  const choices = [caseItem.cause, 'The layout file is missing', 'Bootstrap is not loaded']

  return (
    <article className="clinic-card glow-card">
      <span>Symptom</span>
      <h3>{caseItem.symptom}</h3>
      <p>{caseItem.clue}</p>
      <div className="option-list">
        {choices.map((choice) => (
          <button
            key={choice}
            className={selected === choice ? 'chosen' : ''}
            onClick={() => onSelect(choice)}
          >
            {choice}
          </button>
        ))}
      </div>
      <button className="secondary-button fit" onClick={() => setRevealed((value) => !value)}>
        {revealed ? 'Hide fix' : 'Reveal fix'}
      </button>
      {revealed && <div className="result-note">{caseItem.fix}</div>}
    </article>
  )
}

function ExamPage({ progress, percent, saveAnswer }) {
  const answered = examQuestions.filter((question, index) => {
    return progress.answers[`exam-${index}`] === question.answer
  }).length
  const ready = percent >= 80 && answered >= 8

  return (
    <section className="exam-page page-enter">
      <div className="tool-heading">
        <span className="eyebrow">Real exam questions</span>
        <h2>{ready ? 'You are ready for the MVC exam.' : 'Keep drilling the weak spots.'}</h2>
        <p>Answer questions from every module. Your readiness updates as you complete lessons.</p>
      </div>
      <div className="exam-meter">
        <ProgressBar value={Math.min(100, Math.round((percent + answered * 8) / 2))} />
        <span>{answered}/{examQuestions.length} correct answers saved</span>
      </div>
      <div className="question-list">
        {examQuestions.map((question, index) => (
          <QuestionCard
            key={`${question.module}-${question.q}`}
            question={question}
            selected={progress.answers[`exam-${index}`]}
            onSelect={(choice) => saveAnswer(`exam-${index}`, choice)}
          />
        ))}
      </div>
    </section>
  )
}

function ForumPage() {
  const [threads, setThreads] = useState(forumThreads)
  const [title, setTitle] = useState('')

  const addThread = (event) => {
    event.preventDefault()
    if (!title.trim()) return
    setThreads((current) => [
      {
        title,
        tag: 'Student question',
        replies: 0,
        excerpt: 'Saved locally for this practice session. Bring it to class or answer it after the lesson.',
      },
      ...current,
    ])
    setTitle('')
  }

  return (
    <section className="forum-page page-enter">
      <div className="tool-heading">
        <span className="eyebrow">Class forum</span>
        <h2>Questions students actually ask.</h2>
        <p>A forum-style area for routing confusion, validation mistakes, and CRUD bugs.</p>
      </div>

      <form className="ask-box" onSubmit={addThread}>
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Ask about a route, controller, view, or exam trap..."
        />
        <button className="primary-button">Post</button>
      </form>

      <div className="thread-list">
        {threads.map((thread) => (
          <article className="thread" key={thread.title}>
            <span>{thread.tag}</span>
            <h3>{thread.title}</h3>
            <p>{thread.excerpt}</p>
            <small>{thread.replies} replies</small>
          </article>
        ))}
      </div>
    </section>
  )
}

function CodePlayground({ module }) {
  const [code, setCode] = useState(module.exercise.starter)
  const [showHint, setShowHint] = useState(false)

  return (
    <section className="article-section">
      <h3>Practice</h3>
      <p>{module.exercise.prompt}</p>
      <textarea className="code-editor" value={code} onChange={(event) => setCode(event.target.value)} />
      <div className="action-row">
        <button className="secondary-button" onClick={() => setShowHint((value) => !value)}>
          {showHint ? 'Hide hint' : 'Hint'}
        </button>
        <button className="secondary-button" onClick={() => setCode(module.exercise.solution)}>
          Fill solution
        </button>
      </div>
      {showHint && <div className="result-note">{module.exercise.hint}</div>}
    </section>
  )
}

function PredictOutput({ module, saved, saveAnswer }) {
  const [answer, setAnswer] = useState(saved || '')
  const [revealed, setRevealed] = useState(false)

  return (
    <section className="article-section">
      <h3>Predict the output</h3>
      <p>{module.predict.question}</p>
      <input
        value={answer}
        onChange={(event) => setAnswer(event.target.value)}
        placeholder="Write your prediction..."
      />
      <div className="action-row">
        <button className="primary-button" onClick={() => saveAnswer(`${module.slug}-predict`, answer)}>
          Save answer
        </button>
        <button className="secondary-button" onClick={() => setRevealed((value) => !value)}>
          Reveal
        </button>
      </div>
      {revealed && <CodeBlock code={module.predict.answer} compact />}
    </section>
  )
}

function FixBugChallenge({ module }) {
  const [revealed, setRevealed] = useState(false)

  return (
    <section className="article-section">
      <h3>Fix the bug: {module.bug.title}</h3>
      <CodeBlock code={module.bug.broken} />
      <button className="secondary-button fit" onClick={() => setRevealed((value) => !value)}>
        {revealed ? 'Hide fix' : 'Show fix'}
      </button>
      {revealed && (
        <>
          <CodeBlock code={module.bug.fix} />
          <p>{module.bug.reason}</p>
        </>
      )}
    </section>
  )
}

function FormSimulator() {
  const [name, setName] = useState('')
  const [age, setAge] = useState('')
  const valid = name.trim().length > 0 && Number(age) >= 18 && Number(age) <= 60

  return (
    <section className="article-section">
      <h3>Form submission simulator</h3>
      <div className="form-sim">
        <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" />
        <input value={age} onChange={(event) => setAge(event.target.value)} placeholder="Age" />
      </div>
      <div className="flow-line">
        <span className={name ? 'active' : ''}>Input</span>
        <span className={name || age ? 'active' : ''}>Model Binding</span>
        <span className={valid ? 'active' : ''}>Validation</span>
        <span className={valid ? 'active' : ''}>{valid ? 'Redirect to Index' : 'Return View(model)'}</span>
      </div>
    </section>
  )
}

function QuizPanel({ module, progress, saveAnswer }) {
  return (
    <section className="article-section">
      <h3>Mini quiz</h3>
      <div className="question-list">
        {module.quiz.map((question, index) => (
          <QuestionCard
            key={question.q}
            question={question}
            selected={progress.answers[`${module.slug}-quiz-${index}`]}
            onSelect={(choice) => saveAnswer(`${module.slug}-quiz-${index}`, choice)}
          />
        ))}
      </div>
    </section>
  )
}

function QuestionCard({ question, selected, onSelect }) {
  return (
    <article className="question-card">
      <span>{question.module || 'Mini quiz'}</span>
      <h3>{question.q}</h3>
      <div className="option-list">
        {question.options.map((option, index) => {
          const chosen = selected === index
          const correct = selected !== undefined && index === question.answer
          return (
            <button
              key={option}
              className={`${chosen ? 'chosen' : ''} ${correct ? 'correct' : ''}`}
              onClick={() => onSelect(index)}
            >
              {option}
            </button>
          )
        })}
      </div>
    </article>
  )
}

function MvcFlow({ steps }) {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((current) => (current + 1) % steps.length)
    }, 1800)
    return () => clearInterval(timer)
  }, [steps.length])

  return (
    <section className="article-section">
      <h3>Visual flow</h3>
      <div className="flow-line">
        {steps.map((step, index) => (
          <button
            key={step}
            className={active === index ? 'active' : ''}
            onClick={() => setActive(index)}
          >
            {step}
          </button>
        ))}
      </div>
    </section>
  )
}

function RouteStep({ label, value, active }) {
  return (
    <div className={`route-step ${active ? 'active' : ''}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function TwoColumn({ leftTitle, leftItems, rightTitle, rightItems }) {
  return (
    <section className="two-column">
      <div className="article-section">
        <h3>{leftTitle}</h3>
        <ul>
          {leftItems.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>
      <div className="article-section accent-section">
        <h3>{rightTitle}</h3>
        <ul>
          {rightItems.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </div>
    </section>
  )
}

function CodeBlock({ code, compact = false }) {
  return <pre className={compact ? 'compact' : ''}><code>{code}</code></pre>
}

function ProgressBar({ value }) {
  return (
    <div className="progress-bar" aria-label={`Progress ${value}%`}>
      <span style={{ width: `${value}%` }} />
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function analyzeRoute(rawUrl) {
  const normalized = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl}`
  const parts = normalized.split('/').filter(Boolean)
  const [controller = 'Home', action = 'Index', id] = parts
  const absoluteDetails = parts[0] === 'Details'

  if (absoluteDetails) {
    const matched = /^\d+$/.test(parts[1] || '')
    return {
      normalized,
      controller: 'Students',
      action: 'Details',
      id: parts[1] || '',
      matched,
      message: matched
        ? 'Matched absolute route: ~/Details/{id:int}'
        : 'No match: absolute Details route needs a numeric id.',
    }
  }

  if (controller === 'Students' && action === 'Details' && id && !/^\d+$/.test(id)) {
    return {
      normalized,
      controller,
      action,
      id,
      matched: false,
      message: 'No match when the route requires {id:int}. The action is not reached.',
    }
  }

  return {
    normalized,
    controller,
    action,
    id,
    matched: true,
    message: 'Matched conventional route: {controller=Home}/{action=Index}/{id?}',
  }
}

function isActive(href, route) {
  if (href.includes('/lessons')) {
    return route.page === 'lessons'
  }
  return href === `#/${route.page}`
}

function titleForRoute(page) {
  const titles = {
    dashboard: 'Dashboard',
    roadmap: 'Study roadmap',
    playground: 'Code playground',
    'route-lab': 'Route lab',
    flashcards: 'Flashcards',
    glossary: 'Glossary',
    projects: 'Project builder',
    mistakes: 'Mistake clinic',
    exam: 'Exam room',
    forum: 'Class forum',
  }
  return titles[page] || 'Dashboard'
}

export default App
