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
  };
  home: {
    sideQuestion: string;
    sideHelp: string;
    start: string;
    continue: string;
    today: string;
    changeText: string;
    check: string;
    checkHint: string;
    checkDue: string;
    progress: string;
    settings: string;
    about: string;
  };
  side: { left: string; right: string; none: string };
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
    readAgain: string;
    doneToday: string;
  };
  texts: {
    title: string;
    yours: string;
    read: string;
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
    start: string;
    textOf: string;
    getReady: string;
    done: string;
    yes: string;
    no: string;
    readAgain: string;
    result: string;
    correct: string;
    previous: string;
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
    side: string;
    delete: string;
    deleteExplain: string;
    deleteConfirm: string;
    cancel: string;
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
    creditTitle: string;
    credit: string;
  };
  starter: { title: string; text: string };
  /** Six texts: checks alternate between the first three and the last three. */
  checkTexts: CheckText[];
};
