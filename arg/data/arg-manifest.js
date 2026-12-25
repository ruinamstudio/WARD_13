window.WARD13_ARG_MANIFEST = {
  schemaVersion: 1,
  id: "ward13-odaiba-archive",
  institution: {
    id: "shiokai-daiba-memorial",
    fictional: true,
    region: "東京臨海副都心・台場地区"
  },
  storageKey: "ward13_arg_state_v3",
  completeKey: "ward13_arg_complete_v3",
  views: [
    { id: "portal", file: "index.html", public: true, navigation: true },
    { id: "about", file: "about.html", public: true, navigation: false },
    { id: "news", file: "news.html", public: true, navigation: false },
    { id: "cooperation", file: "cooperation.html", public: true, navigation: false },
    { id: "outpatient", file: "outpatient.html", public: true, navigation: true },
    { id: "departments", file: "departments.html", public: true, navigation: true },
    { id: "department", file: "department.html", public: true, navigation: false, footer: false },
    { id: "doctors", file: "doctors.html", public: true, navigation: true },
    { id: "floor", file: "floor.html", public: true, navigation: true },
    { id: "access", file: "access.html", public: true, navigation: true },
    { id: "beauty", file: "beauty.html", public: false, footer: false },
    { id: "lost", file: "old/ward-13-observation/index.html", public: false }
  ],
  clues: [
    { id: "floor_13_omitted" },
    { id: "date_0715" },
    { id: "archive_13_exists" },
    { id: "maintenance_crt_w13" },
    { id: "cicada_channel" },
    { id: "record_case_00" },
    { id: "alias_utsugi" },
    { id: "staff_override" },
    { id: "terminal_patient_zero" },
    { id: "terminal_not_discharged" },
    { id: "seagull_marker" },
    { id: "trauma_firstborn" },
    { id: "trauma_conditional_love" },
    { id: "trauma_dissociation" },
    { id: "trauma_panic" },
    { id: "trauma_many_tabs" },
    { id: "trauma_testimony_overwritten" },
    { id: "trauma_body_evidence" },
    { id: "trauma_compensation_collateral" },
    { id: "akiba_mai_recognized" },
    { id: "photo_subjects_identical" },
    { id: "beautiful_note" },
    { id: "final_open_door" }
  ],
  timeline: [
    { id: "annex_open", date: "2001-04-01", sources: ["portal"] },
    { id: "case_zero", date: "2013-07-13", sources: ["records", "archive"] },
    { id: "ward_closed", date: "2013-09-13", sources: ["archive", "staff"] },
    { id: "system_migrated", date: "2016-01-04", sources: ["archive"] },
    { id: "signal_returned", date: "2016-07-15", sources: ["terminal"] }
  ]
};
