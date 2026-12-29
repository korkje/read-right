export type Story = { id: string; title: string; credit: string; text: string };
export type CheckText = { text: string; question: string; answer: boolean };

/** Everything one language needs. `{n}` and `{title}` are filled in by `fill`. */
export type Dictionary = {
  common: {
    tagline: string;
    back: string;
    startOver: string;
    stop: string;
    minutes: string;
    wpm: string;
    notSaved: string;
  };
  home: {
    text: string;
    checkFirst: string;
    today: string;
    practiceHint: string;
    changeText: string;
    independent: string;
    check: string;
    checkHint: string;
    checkMissed: string;
    checkDue: string;
    progress: string;
    settings: string;
    about: string;
  };
  practice: {
    title: string;
    steps: string[];
    warning: string;
    start: string;
    pause: string;
    resume: string;
    speed: string;
    slower: string;
    faster: string;
    size: string;
    smaller: string;
    larger: string;
    finished: string;
    next: string;
    readAgain: string;
    undo: string;
    /** Shown when paused. {n} is a number of minutes. */
    left: string;
    doneToday: string;
  };
  texts: {
    title: string;
    fresh: string;
    freshHint: string;
    yours: string;
    stories: string;
    done: string;
    remove: string;
    wikiTitle: string;
    wikiLabel: string;
    search: string;
    searching: string;
    noResults: string;
    error: string;
    ownTitle: string;
    ownName: string;
    ownText: string;
    ownSave: string;
    full: string;
    topics: string[];
  };
  check: {
    title: string;
    steps: string[];
    sizeHint: string;
    sizePreview: string;
    start: string;
    textOf: string;
    getReady: string;
    interrupted: string;
    done: string;
    yes: string;
    no: string;
    problem: string;
    result: string;
    correct: string;
    previous: string;
    previousSame: string;
    resultHint: string;
    again: string;
    home: string;
  };
  progress: { title: string; total: string; checks: string; none: string };
  settings: {
    title: string;
    language: string;
    appearance: string;
    system: string;
    light: string;
    dark: string;
    data: string;
    backup: string;
    restore: string;
    restoreExplain: string;
    restoreConfirm: string;
    restored: string;
    restoreInvalid: string;
    delete: string;
    deleteExplain: string;
    deleteConfirm: string;
    cancel: string;
  };
  install: {
    offer: string;
    title: string;
    why: string;
    button: string;
    hide: string;
    ios: string;
    iosData: string;
    menu: string;
  };
  about: {
    title: string;
    methodTitle: string;
    method: string;
    evidenceTitle: string;
    evidence: string;
    limitsTitle: string;
    limits: string;
    privacyTitle: string;
    privacy: string;
    credit: string;
    contactTitle: string;
    contact: string;
  };
  /** The text everyone starts with. */
  starter: { title: string; text: string };
  /** More to read. Each language has its own. */
  stories: Story[];
  /** Twelve texts: each check uses the next three. */
  checkTexts: CheckText[];
};
